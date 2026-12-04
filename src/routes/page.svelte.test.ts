import { createRawSnippet, mount, unmount } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-svelte";
import AppShell from "#lib/components/AppShell.svelte";
import FileTreeNav from "#lib/components/FileTreeNav.svelte";
import { DOCS_NAV } from "#lib/docs/nav.ts";
import { shell } from "#lib/shell/shell.svelte.ts";
import { theme } from "#lib/theme/theme.svelte.ts";
import Page from "./+page.svelte";

function renderApp(currentPath = "/", onNavigate: (href: string) => void = () => {}) {
	const children = createRawSnippet(() => ({
		render: () => "<div></div>",
		setup: (target) => {
			const instance = mount(Page, { target });
			return () => {
				void unmount(instance);
			};
		},
	}));
	return render(AppShell, { currentPath, onNavigate, children });
}

function renderDocsShell(onNavigate: (href: string) => void = () => {}) {
	const children = createRawSnippet(() => ({
		render: () => "<div></div>",
		setup: (target) => {
			const instance = mount(FileTreeNav, {
				target,
				props: {
					sections: DOCS_NAV,
					currentPath: "/docs",
					get open() {
						return shell.sidebarOpen;
					},
					onToggle: () => shell.toggleSidebar(),
				},
			});
			return () => {
				void unmount(instance);
			};
		},
	}));
	return render(AppShell, { currentPath: "/docs", onNavigate, children });
}

afterEach(() => {
	document.documentElement.dataset.theme = "dark";
	theme.syncFromDocument();
	shell.reset();
	localStorage.clear();
});

describe("Lumiere app shell and primitives", () => {
	it("defaults to Carbon dark, persists theme toggles via keyboard and button, and swaps wordmark and surface tokens", async () => {
		await renderApp();

		const header = page.getByRole("banner");
		await expect.element(header.getByRole("button", { name: /Carbon/i })).toBeVisible();
		await expect
			.element(page.getByRole("img", { name: "lumiere" }))
			.toHaveAttribute("src", "/brand/logo-wordmark-dark.svg");
		expect(getComputedStyle(document.documentElement).backgroundColor).toBe("rgb(17, 20, 24)");

		await userEvent.keyboard("t");

		await expect.element(header.getByRole("button", { name: /Warm Paper/i })).toBeVisible();
		await expect
			.element(page.getByRole("img", { name: "lumiere" }))
			.toHaveAttribute("src", "/brand/logo-wordmark-light.svg");
		expect(document.documentElement.dataset.theme).toBe("light");
		expect(localStorage.getItem("lumiere-theme")).toBe("light");
		expect(getComputedStyle(document.documentElement).backgroundColor).toBe("rgb(245, 243, 237)");

		await header.getByRole("button", { name: /Warm Paper/i }).click();

		await expect.element(header.getByRole("button", { name: /Carbon/i })).toBeVisible();
		expect(document.documentElement.dataset.theme).toBe("dark");
		expect(localStorage.getItem("lumiere-theme")).toBe("dark");
	});

	it("syncs to pre-set Warm Paper theme after mount and updates the wordmark SVG", async () => {
		document.documentElement.dataset.theme = "light";
		expect(theme.mode).toBe("dark");

		await renderApp();

		await expect
			.element(page.getByRole("banner").getByRole("button", { name: /Warm Paper/i }))
			.toBeVisible();
		await expect
			.element(page.getByRole("img", { name: "lumiere" }))
			.toHaveAttribute("src", "/brand/logo-wordmark-light.svg");
		expect(getComputedStyle(document.documentElement).backgroundColor).toBe("rgb(245, 243, 237)");
	});

	it("opens search with /, navigates via keyboard Enter, and traps/restores focus in help modal", async () => {
		const onNavigate = vi.fn();
		await renderApp("/", onNavigate);

		await userEvent.keyboard("/");
		const searchBox = page.getByRole("combobox", { name: "Search documentation" });
		await expect.element(searchBox).toBeVisible();
		await expect.element(searchBox).toHaveAttribute("aria-activedescendant", "command-result-0");

		await userEvent.fill(searchBox, "intro");
		await expect.element(page.getByRole("option", { name: /Introduction/i })).toBeVisible();
		await userEvent.keyboard("{Enter}");

		expect(onNavigate).toHaveBeenCalledWith("/docs/");
		await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();

		const helpTrigger = page.getByRole("button", { name: "Show keyboard shortcuts" });
		await helpTrigger.click();
		await expect.element(page.getByRole("dialog", { name: "Keyboard shortcuts" })).toBeVisible();
		await expect.element(page.getByRole("button", { name: "Close modal" })).toHaveFocus();

		await userEvent.keyboard("{Tab}");
		await expect.element(page.getByRole("button", { name: "Close modal" })).toHaveFocus();

		await page.getByText("KEYBINDINGS").click();
		await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
		await expect.element(page.getByRole("button", { name: "Close modal" })).toHaveFocus();

		await userEvent.keyboard("{Escape}");
		await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
		await expect.element(helpTrigger).toHaveFocus();
	});

	it("switches install tabs with clicks and arrow keys and toggles folded blocks", async () => {
		await renderApp();

		const panel = page.getByRole("tabpanel");
		await expect.element(panel.getByText(/curl -fsSL/)).toBeVisible();

		const homebrewTab = page.getByRole("tab", { name: "homebrew" });
		await homebrewTab.click();
		await expect.element(panel.getByText(/brew install/)).toBeVisible();

		await userEvent.keyboard("{ArrowRight}");
		await expect.element(panel.getByText(/cargo install/)).toBeVisible();

		const unfoldBtn = page.getByRole("button", { name: /unfold 4 lines/i });
		await expect.element(unfoldBtn).toHaveAttribute("aria-expanded", "false");
		await unfoldBtn.click();
		await expect.element(page.getByText(/lumiere thread list/i)).toBeVisible();
	});

	it("drives the interactive Lumiere TUI twin: files, hunks/full toggle, thread modal, and live agent patch", async () => {
		await page.viewport(414, 896);
		await renderApp();

		const twin = page.getByRole("region", { name: "Interactive Lumiere terminal preview" });
		await expect.element(twin.getByText("·· 3 unchanged lines")).toBeVisible();
		await expect.element(twin.getByText("(4/4 · thread)")).toBeVisible();
		const cartClassLines = twin.getByText("export class Cart {");
		await expect.element(cartClassLines.first()).not.toBeVisible();
		await expect.element(cartClassLines.nth(1)).toBeVisible();

		await twin.getByRole("button", { name: /Full file/i }).click();
		await expect.element(twin.getByText("full file")).toBeVisible();
		await expect.element(twin.getByText("·· 3 unchanged lines")).not.toBeInTheDocument();

		await twin.getByRole("button", { name: /Files/i }).click();
		await expect
			.element(twin.getByRole("complementary", { name: "Changed files" }))
			.not.toBeInTheDocument();
		await twin.getByRole("button", { name: /Files/i }).click();
		await expect.element(twin.getByRole("complementary", { name: "Changed files" })).toBeVisible();

		await twin.getByRole("button", { name: "A coupon.ts" }).click();
		await expect.element(twin.getByText("[2] New File")).toBeVisible();

		await twin.getByRole("button", { name: "M cart.ts" }).click();
		await userEvent.keyboard("z");
		await expect.element(twin.getByText("hunks only")).toBeVisible();

		await twin.getByRole("button", { name: "Enter Thread" }).click();
		const threadDialog = page.getByRole("dialog", { name: /Thread view src\/cart\.ts/i });
		await expect.element(threadDialog).toBeVisible();

		await threadDialog.getByRole("button", { name: /Send to pi/i }).click();
		await expect.element(twin.getByText(/Patch applied live/i), { timeout: 3000 }).toBeVisible();

		await userEvent.keyboard("{Escape}");
		await expect.element(threadDialog).not.toBeInTheDocument();
		await expect.element(twin.getByText("diff updated live")).toBeVisible();

		await userEvent.keyboard("]");
		await expect.element(twin.getByText("(1/4 · hunk)")).toBeVisible();

		const canvas = twin.getByRole("region", { name: "Lumiere TUI canvas" });
		(canvas.element() as HTMLElement).focus();
		await userEvent.keyboard("{Tab}");
		await expect
			.element(twin.getByRole("complementary", { name: "Changed files" }))
			.not.toBeInTheDocument();
	});

	it("switches the benchmark comparison chart between dark and light SVGs on theme toggle", async () => {
		await renderApp();

		const chart = page.getByRole("img", { name: /End-to-end PTY benchmark comparison/i });
		await expect.element(chart).toHaveAttribute("src", "/assets/benchmarks-dark.svg");

		await userEvent.keyboard("t");
		await expect.element(chart).toHaveAttribute("src", "/assets/benchmarks-light.svg");
	});

	it("toggles FileTreeNav on /docs via Tab and highlights the active doc", async () => {
		await renderDocsShell();

		await expect
			.element(page.getByRole("complementary", { name: "Documentation navigation" }))
			.toBeVisible();
		await expect
			.element(page.getByRole("link", { name: "Introduction" }))
			.toHaveAttribute("aria-current", "page");

		await userEvent.keyboard("{Tab}");
		await expect
			.element(page.getByRole("complementary", { name: "Documentation navigation" }))
			.not.toBeInTheDocument();
		await expect.element(page.getByRole("button", { name: "Show file tree" })).toBeVisible();

		await page.getByRole("button", { name: "Show file tree" }).click();
		await expect
			.element(page.getByRole("complementary", { name: "Documentation navigation" }))
			.toBeVisible();
	});

	it("ignores theme shortcut when modifier keys are held or an input is focused", async () => {
		await renderApp();

		await userEvent.keyboard("{Control>}t{/Control}");
		expect(theme.mode).toBe("dark");

		const input = document.createElement("input");
		document.body.append(input);
		try {
			input.focus();
			await userEvent.keyboard("t");
			expect(theme.mode).toBe("dark");
			expect(input.value).toBe("t");
		} finally {
			input.remove();
		}
	});
});
