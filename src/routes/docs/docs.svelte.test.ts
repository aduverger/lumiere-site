import { createRawSnippet, mount, unmount } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-svelte";
import AppShell from "#lib/components/AppShell.svelte";
import DocPage from "#lib/components/DocPage.svelte";
import FileTreeNav from "#lib/components/FileTreeNav.svelte";
import { DOCS_NAV, type LoadedDoc, type SearchEntry } from "#lib/docs/nav.ts";
import { shell } from "#lib/shell/shell.svelte.ts";

const SAMPLE_DOC: LoadedDoc = {
	item: {
		title: "Configuration & Themes",
		href: "/docs/reference/configuration/",
		file: "reference/configuration.md",
		section: "Reference",
	},
	description: "Configure Lumiere themes, wrapping, view mode, and agent host.",
	blocks: [
		{
			kind: "html",
			html: `
<p>Configure Lumiere in <code>lumiere.config.json</code>.</p>
<h2 id="built-in-themes" class="doc-heading">Built-in themes<a class="doc-heading-anchor" href="#built-in-themes">#</a></h2>
<div class="doc-codeblock">
	<div class="doc-codeblock-header">
		<span class="doc-codeblock-lang">json</span>
		<button type="button" class="doc-codeblock-copy" data-copy-code aria-label="Copy code" title="Copy code"><svg class="icon-copy" viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"></svg><svg class="icon-check" viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"></svg></button>
	</div>
	<pre class="shiki lumiere-dark" tabindex="0"><code><span class="line"><span style="color:#94C6F5">"theme"</span></span></code></pre>
</div>
<h2 id="environment-variables" class="doc-heading">Environment variables<a class="doc-heading-anchor" href="#environment-variables">#</a></h2>
<p>Set <code>LUMIERE_THEME</code> to override defaults.</p>
<img class="bench-chart" src="/assets/benchmarks-dark.svg" alt="Benchmark chart" />
`,
		},
		{ kind: "install-tabs" },
	],
	toc: [
		{ id: "built-in-themes", text: "Built-in themes", level: 2 },
		{ id: "environment-variables", text: "Environment variables", level: 2 },
	],
	prev: {
		title: "CLI Reference",
		href: "/docs/reference/cli/",
		file: "reference/cli.md",
		section: "Reference",
	},
	next: {
		title: "Keybindings",
		href: "/docs/reference/keybindings/",
		file: "reference/keybindings.md",
		section: "Reference",
	},
};

const SAMPLE_SEARCH_ENTRIES: readonly SearchEntry[] = [
	{
		title: "Home",
		href: "/",
		section: "Site",
		subtitle: "Overview",
	},
	{
		title: "Configuration & Themes",
		href: "/docs/reference/configuration/",
		section: "Reference",
		subtitle: "reference/configuration.md",
		headings: [{ id: "built-in-themes", text: "Built-in themes" }],
		body: "Choose from catppuccin-mocha, lumiere-dark, and flexoki.",
	},
	{
		title: "Keybindings",
		href: "/docs/reference/keybindings/",
		section: "Reference",
		subtitle: "reference/keybindings.md",
		headings: [{ id: "review-threads", text: "Review threads" }],
		body: "Press Alt+Enter to save a comment as queued.",
	},
];

function renderDocsApp(onNavigate: (href: string) => void = () => {}) {
	const children = createRawSnippet(() => ({
		render: () => '<div style="display:flex"></div>',
		setup: (target) => {
			const navInstance = mount(FileTreeNav, {
				target,
				props: {
					sections: DOCS_NAV,
					currentPath: SAMPLE_DOC.item.href,
					get open() {
						return shell.sidebarOpen;
					},
					onToggle: () => shell.toggleSidebar(),
				},
			});
			const docInstance = mount(DocPage, {
				target,
				props: { doc: SAMPLE_DOC },
			});
			return () => {
				void unmount(docInstance);
				void unmount(navInstance);
			};
		},
	}));

	return render(AppShell, {
		currentPath: SAMPLE_DOC.item.href,
		searchEntries: SAMPLE_SEARCH_ENTRIES,
		onNavigate,
		children,
	});
}

afterEach(() => {
	vi.restoreAllMocks();
	shell.reset();
});

describe("Documentation page experience", () => {
	it("renders TOC, prev/next pager, code copy feedback, [ / ] section navigation, and { / } page navigation", async () => {
		await page.viewport(1280, 860);
		const onNavigate = vi.fn();
		await renderDocsApp(onNavigate);

		await expect
			.element(page.getByRole("heading", { name: "Configuration & Themes" }))
			.toBeVisible();
		expect(document.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(
			"https://lumiere.computer/docs/reference/configuration/",
		);
		expect(document.querySelector('meta[property="og:title"]')?.getAttribute("content")).toBe(
			"Configuration & Themes · Lumiere Docs",
		);
		await expect.element(page.getByRole("complementary", { name: "On this page" })).toBeVisible();

		const installPanel = page.getByRole("tabpanel");
		await expect.element(installPanel.getByText(/curl -fsSL/)).toBeVisible();
		const installCmd = installPanel.element().querySelector<HTMLElement>("code");
		expect(installCmd).not.toBeNull();
		expect(getComputedStyle(installCmd as HTMLElement).borderTopWidth).toBe("0px");
		expect(getComputedStyle(installCmd as HTMLElement).backgroundColor).toBe("rgba(0, 0, 0, 0)");
		await page.getByRole("tab", { name: "homebrew" }).click();
		await expect.element(installPanel.getByText(/brew install/)).toBeVisible();
		await userEvent.keyboard("{ArrowRight}");
		await expect.element(installPanel.getByText(/cargo install/)).toBeVisible();
		await expect
			.element(page.getByRole("link", { name: /Previous · Reference/i }))
			.toHaveAttribute("href", "/docs/reference/cli/");
		await expect
			.element(page.getByRole("link", { name: /Next · Reference/i }))
			.toHaveAttribute("href", "/docs/reference/keybindings/");

		const writeText = vi
			.spyOn(navigator.clipboard, "writeText")
			.mockRejectedValueOnce(new Error("denied"))
			.mockResolvedValueOnce();
		const copyBtn = page.getByRole("button", { name: "Copy code" });
		await copyBtn.click();
		await expect.element(copyBtn).toHaveAttribute("aria-label", "Copy code");

		await copyBtn.click();
		expect(writeText).toHaveBeenCalledWith('"theme"');
		await expect
			.element(page.getByRole("button", { name: "Copied code" }))
			.toHaveClass(/is-copied/);

		const codePre = document.querySelector<HTMLPreElement>("pre.shiki[tabindex='0']");
		expect(codePre).not.toBeNull();
		codePre?.focus();
		await userEvent.keyboard("{Tab}");
		await expect
			.element(page.getByRole("complementary", { name: "Documentation navigation" }))
			.toBeVisible();

		(document.activeElement as HTMLElement | null)?.blur();

		const statusbar = page.getByRole("contentinfo", { name: "Status bar" });
		const toc = page.getByRole("complementary", { name: "On this page" });
		await expect
			.element(statusbar.getByRole("button", { name: "Previous section" }))
			.toBeDisabled();
		await expect.element(statusbar.getByRole("button", { name: "Next section" })).toBeEnabled();
		await expect
			.element(toc.getByRole("link", { name: "Built-in themes" }))
			.toHaveClass(/is-active/);

		await userEvent.keyboard("]");
		await expect
			.element(toc.getByRole("link", { name: "Environment variables" }))
			.toHaveClass(/is-active/);
		await expect.element(statusbar.getByRole("button", { name: "Previous section" })).toBeEnabled();
		await expect.element(statusbar.getByRole("button", { name: "Next section" })).toBeDisabled();

		await userEvent.keyboard("[[");
		await expect
			.element(toc.getByRole("link", { name: "Built-in themes" }))
			.toHaveClass(/is-active/);

		await userEvent.keyboard("}");
		expect(onNavigate).toHaveBeenCalledWith("/docs/reference/keybindings/");

		await userEvent.keyboard("{{");
		expect(onNavigate).toHaveBeenCalledWith("/docs/reference/cli/");

		await statusbar.getByRole("button", { name: "Next page" }).click();
		expect(onNavigate).toHaveBeenLastCalledWith("/docs/reference/keybindings/");
		await statusbar.getByRole("button", { name: "Previous page" }).click();
		expect(onNavigate).toHaveBeenLastCalledWith("/docs/reference/cli/");
	});

	it("renders Shiki Carbon tokens, benchmark chart, and searches doc headings with /", async () => {
		await page.viewport(1280, 860);
		const onNavigate = vi.fn();
		await renderDocsApp(onNavigate);

		const token = document.querySelector<HTMLElement>(".shiki span[style]");
		expect(token).not.toBeNull();
		expect(getComputedStyle(token as HTMLElement).color).toBe("rgb(148, 198, 245)");
		await expect.element(page.getByRole("img", { name: "Benchmark chart" })).toBeVisible();

		await userEvent.keyboard("/");
		const searchBox = page.getByRole("combobox", { name: "Search documentation" });
		await userEvent.fill(searchBox, "built-in themes");
		await expect.element(page.getByText("§ Built-in themes")).toBeVisible();
		await userEvent.keyboard("{Enter}");

		expect(onNavigate).toHaveBeenCalledWith("/docs/reference/configuration/#built-in-themes");
	});
});
