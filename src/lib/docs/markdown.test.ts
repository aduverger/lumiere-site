import { describe, expect, it } from "vitest";
import { loadDocByHref, loadSearchIndex } from "./content.server.ts";
import { renderDocMarkdown, resolveAssetSrc, resolveDocHref, slugifyHeading } from "./markdown.ts";
import { ALL_DOCS, filterSearchEntries } from "./nav.ts";

describe("docs markdown and Shiki pipeline", () => {
	it("generates GitHub-compatible heading slugs", () => {
		expect(slugifyHeading("Built-in themes")).toBe("built-in-themes");
		expect(slugifyHeading("Host auto-detection and environment variables")).toBe(
			"host-auto-detection-and-environment-variables",
		);
		expect(slugifyHeading("Performance comparison")).toBe("performance-comparison");
	});

	it("rewrites internal markdown and asset links and rejects broken doc links", () => {
		expect(resolveDocHref("introduction.md", "getting-started/installation.md")).toBe(
			"/docs/getting-started/installation/",
		);
		expect(resolveDocHref("guide/navigating-diffs.md", "../reference/configuration.md")).toBe(
			"/docs/reference/configuration/",
		);
		expect(
			resolveDocHref("architecture/performance.md", "../comparison.md#performance-comparison"),
		).toBe("/docs/comparison/#performance-comparison");
		expect(resolveDocHref("reference/cli.md", "configuration.md")).toBe(
			"/docs/reference/configuration/",
		);
		expect(resolveDocHref("reference/configuration.md", "#built-in-themes")).toBe(
			"#built-in-themes",
		);
		expect(resolveDocHref("introduction.md", "https://github.com/aduverger/lumiere")).toBe(
			"https://github.com/aduverger/lumiere",
		);

		expect(() => resolveDocHref("guide/review-threads.md", "../does-not-exist.md")).toThrow(
			/Broken internal doc link/,
		);

		expect(resolveAssetSrc("assets/benchmarks-dark.svg")).toBe("/assets/benchmarks-dark.svg");
		expect(resolveAssetSrc("../assets/screenshots/thread.png")).toBe(
			"/assets/screenshots/thread.png",
		);
	});

	it("renders Shiki blocks, callouts, install-tabs embeds, and deduplicated TOC", async () => {
		const sample = `# Sample Page

Lead paragraph with [config](../reference/configuration.md#built-in-themes) and [GitHub](https://github.com/aduverger/lumiere).

<!-- lumiere:install-tabs -->

## Overview

> [!TIP]
> Press <kbd>Tab</kbd> to toggle the sidebar.

\`\`\`conf
allow_remote_control socket-only
\`\`\`

\`\`\`text
┌─────────┐
│ lumiere │
└─────────┘
\`\`\`

## Overview

Second section with <img src="../assets/screenshots/thread.png" alt="Thread" /> and <video src="assets/demo/lumiere-demo-pi.mp4" poster="assets/demo/lumiere-demo-pi-poster.webp"></video>.
`;

		const rendered = await renderDocMarkdown(sample, "guide/sample.md");

		expect(rendered.description).toContain("Lead paragraph with config and GitHub.");
		expect(rendered.toc).toEqual([
			{ id: "overview", text: "Overview", level: 2 },
			{ id: "overview-1", text: "Overview", level: 2 },
		]);
		expect(rendered.blocks.map((b) => b.kind)).toEqual(["html", "install-tabs", "html"]);

		const allHtml = rendered.blocks
			.filter((b) => b.kind === "html")
			.map((b) => b.html)
			.join("\n");

		expect(allHtml).toContain('href="/docs/reference/configuration/#built-in-themes"');
		expect(allHtml).toContain('target="_blank" rel="noreferrer"');
		expect(allHtml).toContain("doc-callout-tip");
		expect(allHtml).toContain('class="shiki lumiere-dark"');
		expect(allHtml).toContain("color:#E9E5D8");
		expect(allHtml).toContain("data-copy-code");
		expect(allHtml).toContain("doc-codeblock is-diagram");
		expect(allHtml).toContain('src="/assets/screenshots/thread.png"');
		expect(allHtml).toContain('src="/assets/demo/lumiere-demo-pi.mp4"');
		expect(allHtml).toContain('poster="/assets/demo/lumiere-demo-pi-poster.webp"');
	});

	it("compiles all 17 repository documentation pages and builds the search index cleanly", async () => {
		const loadedDocs = new Map<string, NonNullable<Awaited<ReturnType<typeof loadDocByHref>>>>();
		for (const docItem of ALL_DOCS) {
			const loaded = await loadDocByHref(docItem.href);
			expect(loaded).not.toBeNull();
			expect(loaded?.item.file).toBe(docItem.file);
			expect(loaded?.blocks.length).toBeGreaterThan(0);
			expect(loaded?.description.length).toBeGreaterThan(10);
			if (loaded) {
				loadedDocs.set(docItem.href, loaded);
			}
		}

		const htmlByHref = new Map<string, string>();
		for (const [docHref, loaded] of loadedDocs) {
			htmlByHref.set(
				docHref,
				loaded.blocks
					.filter((block) => block.kind === "html")
					.map((block) => block.html)
					.join("\n"),
			);
		}

		for (const [docHref, html] of htmlByHref) {
			for (const match of html.matchAll(/href="((?:\/docs[^"#]*)?#([^"]+))"/g)) {
				const fullHref = match[1] ?? "";
				const hashId = match[2] ?? "";
				const targetHref = fullHref.startsWith("#")
					? docHref
					: fullHref.slice(0, fullHref.indexOf("#"));
				const targetHtml = htmlByHref.get(targetHref);
				expect(targetHtml, `Missing target doc ${targetHref} linked from ${docHref}`).toBeDefined();
				expect(
					targetHtml?.includes(`id="${hashId}"`),
					`Missing heading #${hashId} on ${targetHref} (linked from ${docHref})`,
				).toBe(true);
			}
		}

		const searchIndex = await loadSearchIndex();
		expect(searchIndex).toHaveLength(ALL_DOCS.length + 1);
		expect(filterSearchEntries("GATHERING_TIME", searchIndex)[0]?.href).toBe(
			"/docs/architecture/performance/#measured-results",
		);

		const introHtml = htmlByHref.get("/docs/");
		expect(introHtml).toContain('src="/assets/demo/lumiere-demo-pi.mp4"');
		expect(introHtml).toContain('poster="/assets/demo/lumiere-demo-pi-poster.webp"');

		const installDoc = loadedDocs.get("/docs/getting-started/installation/");
		expect(installDoc?.description).toBe(
			"Lumiere runs on Linux and macOS. Building from source requires Rust 1.97.1 or later.",
		);
		expect(
			filterSearchEntries("~/.config/lumiere/config.toml", searchIndex).map((hit) => hit.href),
		).toContain("/docs/reference/configuration/#configuration-file");
		expect(filterSearchEntries("--config <PATH>", searchIndex).map((hit) => hit.href)).toContain(
			"/docs/reference/cli/#global-options",
		);
		expect(filterSearchEntries("HEAD~2", searchIndex).map((hit) => hit.href)).toContain(
			"/docs/guide/review-targets/#git-and-jujutsu-vcs",
		);
		const sandboxErrorHits = filterSearchEntries(
			"Read-only file system (os error 30)",
			searchIndex,
		);
		expect(sandboxErrorHits[0]?.href).toBe("/docs/guide/coding-agents/#antigravity-agy");
		expect(sandboxErrorHits[0]?.snippet).toContain("Read-only file system (os error 30)");
	});
});
