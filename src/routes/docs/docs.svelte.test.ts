import { createRawSnippet, mount, unmount } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-svelte";
import AppShell from "#lib/components/AppShell.svelte";
import DocPage from "#lib/components/DocPage.svelte";
import FileTreeNav from "#lib/components/FileTreeNav.svelte";
import { DOCS_NAV, type LoadedDoc, type SearchEntry } from "#lib/docs/nav.ts";
import { shell } from "#lib/shell/shell.svelte.ts";
import { theme } from "#lib/theme/theme.svelte.ts";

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
		<button type="button" class="doc-codeblock-copy" data-copy-code aria-label="Copy code">Copy</button>
	</div>
	<pre class="shiki" tabindex="0"><code><span class="line"><span style="--shiki-dark:#94C6F5;--shiki-light:#0E57A6">"theme"</span></span></code></pre>
</div>
<img class="bench-chart bench-chart-dark" src="/assets/benchmarks-dark.svg" alt="Benchmark dark" />
<img class="bench-chart bench-chart-light" src="/assets/benchmarks-light.svg" alt="Benchmark light" />
`,
		},
		{ kind: "install-tabs" },
	],
	toc: [{ id: "built-in-themes", text: "Built-in themes", level: 2 }],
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
	document.documentElement.dataset.theme = "dark";
	theme.syncFromDocument();
	shell.reset();
	localStorage.clear();
});

describe("Documentation page experience", () => {
	it("renders TOC, prev/next pager, code copy feedback, and [ / ] keyboard navigation", async () => {
		await page.viewport(1280, 860);
		const onNavigate = vi.fn();
		await renderDocsApp(onNavigate);

		await expect
			.element(page.getByRole("heading", { name: "Configuration & Themes" }))
			.toBeVisible();
		await expect.element(page.getByRole("complementary", { name: "On this page" })).toBeVisible();

		const installPanel = page.getByRole("tabpanel");
		await expect.element(installPanel.getByText(/curl -fsSL/)).toBeVisible();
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
		await expect.element(copyBtn).toHaveTextContent("Copy");

		await copyBtn.click();
		expect(writeText).toHaveBeenCalledWith('"theme"');
		await expect.element(copyBtn).toHaveTextContent("Copied");

		const codePre = document.querySelector<HTMLPreElement>("pre.shiki[tabindex='0']");
		expect(codePre).not.toBeNull();
		codePre?.focus();
		await userEvent.keyboard("{Tab}");
		await expect
			.element(page.getByRole("complementary", { name: "Documentation navigation" }))
			.toBeVisible();

		(document.activeElement as HTMLElement | null)?.blur();
		await userEvent.keyboard("]");
		expect(onNavigate).toHaveBeenCalledWith("/docs/reference/keybindings/");

		await userEvent.keyboard("[[");
		expect(onNavigate).toHaveBeenCalledWith("/docs/reference/cli/");
	});

	it("searches doc headings and body snippets with / and re-themes Shiki and benchmark charts on t", async () => {
		await page.viewport(1280, 860);
		const onNavigate = vi.fn();
		await renderDocsApp(onNavigate);

		const token = document.querySelector<HTMLElement>(".shiki span[style]");
		expect(token).not.toBeNull();
		expect(getComputedStyle(token as HTMLElement).color).toBe("rgb(148, 198, 245)");
		await expect.element(page.getByRole("img", { name: "Benchmark dark" })).toBeVisible();

		await userEvent.keyboard("t");
		expect(getComputedStyle(token as HTMLElement).color).toBe("rgb(14, 87, 166)");
		await expect.element(page.getByRole("img", { name: "Benchmark light" })).toBeVisible();

		await userEvent.keyboard("/");
		const searchBox = page.getByRole("combobox", { name: "Search documentation" });
		await userEvent.fill(searchBox, "built-in themes");
		await expect.element(page.getByText("§ Built-in themes")).toBeVisible();
		await userEvent.keyboard("{Enter}");

		expect(onNavigate).toHaveBeenCalledWith("/docs/reference/configuration/#built-in-themes");
	});
});
