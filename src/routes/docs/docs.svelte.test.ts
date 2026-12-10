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
<p>Configure Lumiere in <code>config.toml</code>.</p>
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
		body: "Overview, install, and interactive TUI",
	},
	{
		title: "Configuration & Themes",
		href: "/docs/reference/configuration/",
		section: "Reference",
		sections: [
			{
				id: "built-in-themes",
				heading: "Built-in themes",
				body: "Choose from catppuccin-mocha, lumiere-dark, and flexoki.",
			},
		],
	},
	{
		title: "Keybindings",
		href: "/docs/reference/keybindings/",
		section: "Reference",
		sections: [
			{
				id: "review-threads",
				heading: "Review threads",
				body: "Press Alt+Enter to save a comment as queued.",
			},
		],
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
					get mobileOpen() {
						return shell.mobileSidebarOpen;
					},
					onToggle: () => shell.toggleSidebar(),
					onCloseMobile: () => shell.closeMobileSidebar(),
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
	delete window.goatcounter;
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

		await userEvent.keyboard("/");
		await userEvent.fill(searchBox, "Alt+Enter");
		await expect.element(page.getByText(/save a comment as queued/)).toBeVisible();
		await userEvent.keyboard("{Enter}");

		expect(onNavigate).toHaveBeenLastCalledWith("/docs/reference/keybindings/#review-threads");
	});

	it("keeps the docs sidebar closed by default on mobile and closes the drawer on page click, backdrop tap, or Escape", async () => {
		await page.viewport(390, 844);
		await renderDocsApp();

		const nav = page.getByRole("complementary", { name: "Documentation navigation" });
		await expect.element(nav).not.toBeInTheDocument();
		await expect
			.element(page.getByRole("heading", { name: "Configuration & Themes" }))
			.toBeVisible();

		const showTreeButton = page.getByRole("button", { name: "Show file tree" });
		await showTreeButton.click();
		await expect.element(nav).toBeVisible();
		await expect.element(showTreeButton).not.toBeInTheDocument();
		expect(document.body.style.overflow).toBe("hidden");

		const preventNav = (event: MouseEvent): void => {
			if (event.target instanceof Element && event.target.closest("a[href]")) {
				event.preventDefault();
			}
		};
		window.addEventListener("click", preventNav);
		try {
			await nav.getByRole("link", { name: "Quick Start" }).click();
		} finally {
			window.removeEventListener("click", preventNav);
		}
		await expect.element(nav).not.toBeInTheDocument();
		await expect.element(showTreeButton).toBeVisible();
		expect(document.body.style.overflow).toBe("");

		const statusbar = page.getByRole("contentinfo", { name: "Status bar" });
		await statusbar.getByRole("button", { name: "Toggle file tree" }).click();
		await expect.element(nav).toBeVisible();

		await page
			.getByRole("button", { name: "Close documentation navigation" })
			.click({ position: { x: 360, y: 200 } });
		await expect.element(nav).not.toBeInTheDocument();

		await statusbar.getByRole("button", { name: "Toggle file tree" }).click();
		await expect.element(nav).toBeVisible();
		await userEvent.keyboard("{Escape}");
		await expect.element(nav).not.toBeInTheDocument();
	});

	it("reports GoatCounter events on successful install-tab copies and skips failed copies", async () => {
		await page.viewport(1280, 860);
		const count = vi.fn();
		window.goatcounter = { count };
		await renderDocsApp();

		const writeText = vi
			.spyOn(navigator.clipboard, "writeText")
			.mockRejectedValueOnce(new Error("denied"))
			.mockResolvedValue();

		const copyBtn = page.getByRole("button", { name: "Copy install command" });
		await copyBtn.click();
		await expect.element(copyBtn).toHaveAttribute("aria-label", "Copy install command");
		expect(count).not.toHaveBeenCalled();

		await copyBtn.click();
		expect(writeText).toHaveBeenLastCalledWith(
			"curl -fsSL https://lumiere.computer/install.sh | sh",
		);
		expect(count).toHaveBeenCalledWith({
			path: "install-copy/curl",
			title: "Copy install (curl)",
			event: true,
		});
		await expect
			.element(page.getByRole("button", { name: "Copied install command" }))
			.toBeVisible();

		await page.getByRole("tab", { name: "homebrew" }).click();
		await page.getByRole("button", { name: "Copy install command" }).click();
		expect(writeText).toHaveBeenLastCalledWith("brew install aduverger/tap/lumiere");
		expect(count).toHaveBeenLastCalledWith({
			path: "install-copy/homebrew",
			title: "Copy install (homebrew)",
			event: true,
		});
		expect(count).toHaveBeenCalledTimes(2);
	});
});
