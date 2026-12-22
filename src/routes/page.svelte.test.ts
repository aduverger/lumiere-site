import { createRawSnippet, mount, unmount } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-svelte";
import AppShell from "#lib/components/AppShell.svelte";
import FileTreeNav from "#lib/components/FileTreeNav.svelte";
import { DOCS_NAV } from "#lib/docs/nav.ts";
import { shell } from "#lib/shell/shell.svelte.ts";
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
					currentPath: "/docs/",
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
			return () => {
				void unmount(instance);
			};
		},
	}));
	return render(AppShell, { currentPath: "/docs/", onNavigate, children });
}

afterEach(() => {
	shell.reset();
	window.scrollTo({ top: 0, behavior: "instant" });
});

describe("Lumiere app shell and homepage", () => {
	it("renders headerless Carbon hero with Install/Documentation links, scroll cue, and minimal StatusBar", async () => {
		await page.viewport(1280, 820);
		await renderApp();

		await expect.element(page.getByRole("banner")).not.toBeInTheDocument();
		const statusbar = page.getByRole("contentinfo", { name: "Status bar" });
		await expect
			.element(statusbar.getByRole("link", { name: "Docs" }))
			.toHaveAttribute("href", "/docs/");
		await expect.element(statusbar.getByRole("button", { name: "Open search" })).toBeVisible();
		await expect
			.element(statusbar.getByRole("button", { name: "Toggle file tree" }))
			.not.toBeInTheDocument();
		await expect
			.element(statusbar.getByRole("button", { name: "Toggle TUI file tree" }))
			.not.toBeInTheDocument();
		await expect
			.element(statusbar.getByRole("button", { name: "Scroll to interactive TUI demo" }))
			.toBeVisible();
		await expect
			.element(page.getByRole("img", { name: "lumiere" }))
			.toHaveAttribute("src", "/brand/logo-wordmark-dark.svg");
		await expect
			.element(
				page.getByRole("region", { name: "Introduction" }).getByRole("link", { name: "Install" }),
			)
			.toHaveAttribute("href", "/docs/getting-started/installation/");
		await expect
			.element(
				page.getByRole("region", { name: "Introduction" }).getByRole("link", {
					name: "Documentation",
				}),
			)
			.toHaveAttribute("href", "/docs/");
		await expect.element(page.getByRole("region", { name: "Demo video" })).not.toBeInTheDocument();
		expect(getComputedStyle(document.documentElement).backgroundColor).toBe("rgb(17, 20, 24)");
		expect(document.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(
			"https://lumiere.computer/",
		);
		expect(document.querySelector('meta[property="og:description"]')?.getAttribute("content")).toBe(
			"A diff-native interface to your coding agent session. Continue the discussion directly on the lines that changed.",
		);
		expect(document.querySelector('script[type="application/ld+json"]')?.textContent).toContain(
			'"@type":"SoftwareApplication"',
		);
	});

	it("opens search with /, navigates via keyboard Enter, and restores focus on Escape", async () => {
		await page.viewport(1280, 820);
		const onNavigate = vi.fn();
		await renderApp("/", onNavigate);

		const searchTrigger = page.getByRole("button", { name: "Open search" });
		await searchTrigger.click();
		const searchBox = page.getByRole("combobox", { name: "Search documentation" });
		await expect.element(searchBox).toBeVisible();
		await expect.element(searchBox).toHaveAttribute("aria-activedescendant", "command-result-0");

		await userEvent.keyboard("{Escape}");
		await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
		await expect.element(searchTrigger).toHaveFocus();

		await userEvent.keyboard("/");
		const dialog = page.getByRole("dialog", { name: "Quick jump and search" });
		expect(dialog.element().textContent).not.toContain(".md");
		await userEvent.fill(searchBox, "intro");
		await expect.element(page.getByRole("option", { name: /Introduction/i })).toBeVisible();
		await userEvent.keyboard("{Enter}");

		expect(onNavigate).toHaveBeenCalledWith("/docs/");
		await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
	});

	it("activates mini-TUI automatically on scroll with StatusBar hints, fixed height, 1/2 panes, i composer, and I threads modal", async () => {
		await page.viewport(1280, 720);
		await renderApp();

		const statusbar = page.getByRole("contentinfo", { name: "Status bar" });
		const demoCue = statusbar.getByRole("button", { name: "Scroll to interactive TUI demo" });
		await expect.element(demoCue).toBeVisible();
		await demoCue.click();

		const stage = page.getByRole("region", { name: "Interactive preview" });
		window.scrollTo({ top: (stage.element() as HTMLElement).offsetTop, behavior: "instant" });
		window.dispatchEvent(new Event("scroll"));

		const twin = page.getByRole("region", { name: "Interactive Lumiere terminal preview" });

		// Viewport activation replaces the hero demo cue with TUI keybindings without clicking inside the TUI.
		await expect.element(demoCue).not.toBeInTheDocument();
		await expect
			.element(statusbar.getByRole("button", { name: "Toggle TUI file tree" }))
			.toBeVisible();
		await expect
			.element(statusbar.getByRole("button", { name: "Add review comment" }))
			.toBeVisible();
		await expect
			.element(statusbar.getByRole("button", { name: "Open threads list" }))
			.toBeVisible();
		await expect.element(twin.getByText("(4/4 hunks)")).toBeVisible();
		await expect.element(twin.getByText("⋯ 2 earlier comments (enter to view)")).toBeVisible();

		const initialHeight = Math.round(twin.element().getBoundingClientRect().height);
		expect(initialHeight).toBeGreaterThan(550);

		// First file fits in hunks-only without trapping page scroll, and becomes scrollable in full-file mode.
		const diffScroll = twin.element().querySelector<HTMLElement>(".rows-scroll");
		expect(diffScroll).not.toBeNull();
		if (!diffScroll) {
			throw new Error("Expected diff scroll container");
		}
		expect(getComputedStyle(diffScroll).overflowY).toBe("hidden");
		expect(getComputedStyle(diffScroll).overscrollBehaviorY).toBe("auto");

		// Keyboard shortcuts work directly without clicking the TUI.
		await userEvent.keyboard("z");
		await expect.element(twin.getByText("full file")).toBeVisible();
		expect(Math.round(twin.element().getBoundingClientRect().height)).toBe(initialHeight);
		await expect.poll(() => getComputedStyle(diffScroll).overflowY).toBe("auto");
		expect(getComputedStyle(diffScroll).overscrollBehaviorY).toBe("contain");
		expect(diffScroll.scrollHeight).toBeGreaterThan(diffScroll.clientHeight);

		await userEvent.keyboard("z");
		await expect.element(twin.getByText("hunks only")).toBeVisible();

		await userEvent.keyboard("{Tab}");
		await expect
			.element(twin.getByRole("complementary", { name: "Changed files" }))
			.not.toBeInTheDocument();

		// Pressing 1 after clicking demo cue + j/k (down/up) + Enter switches cleanly to coupon.ts.
		await userEvent.keyboard("1");
		await expect.element(twin.getByRole("complementary", { name: "Changed files" })).toBeVisible();
		await userEvent.keyboard("j");
		await userEvent.keyboard("{Enter}");
		await expect.element(twin.getByText("[2] New File")).toBeVisible();
		expect(Math.round(twin.element().getBoundingClientRect().height)).toBe(initialHeight);

		// Switch back to cart.ts via { (previous file) and verify } advances back.
		await userEvent.keyboard("{{");
		await expect.element(twin.getByText("[2] Old")).toBeVisible();
		await userEvent.keyboard("}");
		await expect.element(twin.getByText("[2] New File")).toBeVisible();

		// Switch back to cart.ts via 1 + k (up) + Enter.
		await userEvent.keyboard("1");
		await userEvent.keyboard("k");
		await userEvent.keyboard("{Enter}");
		await expect.element(twin.getByText("[2] Old")).toBeVisible();

		// Toggle Old-only (0), New-only (-), exit fullscreen (=), and toggle unified/split (=).
		await userEvent.keyboard("0");
		await expect.element(twin.getByText("old only")).toBeVisible();
		await userEvent.keyboard("-");
		await expect.element(twin.getByText("[2] New", { exact: true })).toBeVisible();
		await userEvent.keyboard("=");
		await expect.element(twin.getByText("[2] Old")).toBeVisible();
		await userEvent.keyboard("=");
		await expect.element(twin.getByText("unified view")).toBeVisible();
		await expect.element(twin.getByText("[2] Diff", { exact: true })).toBeVisible();
		const hunkLines = Array.from(
			twin
				.element()
				.querySelectorAll<HTMLElement>(
					'.unified-line[data-row-id="cart-58"], .unified-line[data-row-id="cart-59"]',
				),
		).map((el) => el.textContent.replace(/\s+/g, " ").trim());
		expect(hunkLines).toEqual([
			'53 - return { amount: 490, currency: "EUR" };',
			"58 + const free = this.subtotal().amount >= 5000;",
			'59 + return { amount: free ? 0 : 490, currency: "EUR" };',
		]);
		await userEvent.keyboard("=");
		await expect.element(twin.getByText("split view")).toBeVisible();
		await expect.element(twin.getByText("[2] Old")).toBeVisible();

		// Clicking the unread badge in the footer opens the Threads modal directly on the Unread tab.
		await twin.getByRole("button", { name: "Open 1 unread thread" }).click();
		const footerThreadsDialog = page.getByRole("dialog", { name: "Threads" });
		await expect.element(footerThreadsDialog).toBeVisible();
		await expect
			.element(footerThreadsDialog.getByRole("tab", { name: "Unread (1)" }))
			.toHaveAttribute("aria-selected", "true");
		await userEvent.keyboard("{Escape}");
		await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();

		// Clicking a StatusBar TUI hint blurs itself so Enter on a threadless hunk does not re-trigger it.
		await userEvent.keyboard("]");
		await expect.element(twin.getByText("(2/4 hunks)")).toBeVisible();
		await statusbar.getByRole("button", { name: "Show full file" }).click();
		await expect.element(twin.getByText("full file")).toBeVisible();
		await userEvent.keyboard("{Enter}");
		await expect.element(twin.getByText("full file")).toBeVisible();
		await userEvent.keyboard("z");
		await expect.element(twin.getByText("hunks only")).toBeVisible();

		// Annotate hunk 1 (line 12) with i; typing / inside textarea does not open search.
		await userEvent.keyboard("i");
		const commentInput = twin.getByRole("textbox", { name: "Review comment" });
		await expect.element(commentInput).toBeVisible();
		await userEvent.type(commentInput, "check / rate bounds{Enter}");
		await expect.element(twin.getByText("check / rate bounds")).toBeVisible();
		await expect
			.element(page.getByRole("combobox", { name: "Search documentation" }))
			.not.toBeInTheDocument();

		// Open I Threads inbox modal, switch tabs with 3 / 1, open Thread View with Enter, Escape back.
		await userEvent.keyboard("I");
		const threadsDialog = page.getByRole("dialog", { name: "Threads" });
		await expect.element(threadsDialog).toBeVisible();
		await expect
			.element(threadsDialog.getByRole("tab", { name: "Open (2)" }))
			.toHaveAttribute("aria-selected", "true");
		await expect.element(threadsDialog.getByRole("tab", { name: "Unread (1)" })).toBeVisible();
		await expect.element(threadsDialog.getByRole("tab", { name: "Resolved (1)" })).toBeVisible();

		await userEvent.keyboard("3");
		await expect
			.element(threadsDialog.getByRole("tab", { name: "Resolved (1)" }))
			.toHaveAttribute("aria-selected", "true");
		await expect.element(threadsDialog.getByText(/Clamp coupon rate/i)).toBeVisible();

		await userEvent.keyboard("1");
		await userEvent.keyboard("m");
		await expect.element(threadsDialog.getByRole("tab", { name: "Unread (0)" })).toBeVisible();
		await userEvent.keyboard("m");
		await expect.element(threadsDialog.getByRole("tab", { name: "Unread (1)" })).toBeVisible();

		await userEvent.keyboard("{Enter}");
		const threadView = page.getByRole("dialog", { name: /Thread view src\/cart\.ts:L58-59/i });
		await expect.element(threadView).toBeVisible();
		await expect.element(threadView.getByText(/4 comments/)).toBeVisible();
		await expect.element(threadView.getByText(/Free shipping from 50 EUR/i)).toBeVisible();
		await expect.element(threadView.getByText(/net\.amount/)).toBeVisible();
		await expect.element(threadView.getByText("ts", { exact: true })).not.toBeInTheDocument();
		const anchorPreview = threadView.element().querySelector<HTMLElement>(".anchor-preview");
		expect(anchorPreview).not.toBeNull();
		if (anchorPreview) {
			expect(anchorPreview.clientHeight).toBeGreaterThanOrEqual(anchorPreview.scrollHeight);
		}

		await userEvent.keyboard("]");
		await expect
			.element(page.getByRole("dialog", { name: /Thread view src\/coupon\.ts:L6-8/i }))
			.toBeVisible();
		await userEvent.keyboard("[[");
		await expect.element(threadView).toBeVisible();

		await userEvent.keyboard("{Escape}");
		await expect.element(threadView).not.toBeInTheDocument();
		await expect.element(page.getByRole("dialog", { name: "Threads" })).toBeVisible();

		await userEvent.keyboard("{Escape}");
		await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();

		// Scrolling away while in full-file mode unfocuses the TUI and resets viewMode back to hunks-only.
		await userEvent.keyboard("z");
		await expect.element(twin.getByText("full file")).toBeVisible();

		window.scrollTo({ top: 0, behavior: "instant" });
		window.dispatchEvent(new Event("scroll"));
		await expect
			.element(statusbar.getByRole("button", { name: "Toggle TUI file tree" }))
			.not.toBeInTheDocument();

		stage.element().scrollIntoView({ behavior: "instant", block: "start" });
		window.dispatchEvent(new Event("scroll"));
		await expect
			.element(statusbar.getByRole("button", { name: "Toggle TUI file tree" }))
			.toBeVisible();
		await expect
			.element(twin.getByRole("button", { name: /Unfold \d+ unchanged lines/i }).first())
			.toBeVisible();
		await expect.element(twin.getByText("check / rate bounds")).toBeVisible();

		// Arrow keys clamp inside the active TUI without scrolling the outer webpage.
		const settledScrollY = window.scrollY;
		await userEvent.keyboard("{ArrowUp}{ArrowUp}{ArrowDown}{ArrowDown}");
		expect(window.scrollY).toBe(settledScrollY);

		window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" });
		window.dispatchEvent(new Event("scroll"));
		await expect
			.element(statusbar.getByRole("button", { name: "Toggle TUI file tree" }))
			.not.toBeInTheDocument();
		await expect.element(demoCue).not.toBeInTheDocument();
	});

	it("keeps LumiereTwin inactive at scrollY=0 on tall narrow viewports where the preview remains mounted", async () => {
		await page.viewport(1024, 1366);
		await renderApp();

		const statusbar = page.getByRole("contentinfo", { name: "Status bar" });
		await expect
			.element(statusbar.getByRole("button", { name: "Scroll to interactive TUI demo" }))
			.toBeVisible();
		await expect
			.element(statusbar.getByRole("button", { name: "Toggle TUI file tree" }))
			.not.toBeInTheDocument();
	});

	it("replaces the mini-TUI with the demo video and hides the demo cue on mobile viewports", async () => {
		await page.viewport(390, 844);
		await renderApp();

		const statusbar = page.getByRole("contentinfo", { name: "Status bar" });
		await expect
			.element(page.getByRole("region", { name: "Interactive preview" }))
			.not.toBeInTheDocument();
		const mobileDemo = page.getByRole("region", { name: "Demo video" });
		await expect.element(mobileDemo).toBeVisible();
		const video = mobileDemo.element().querySelector("video");
		expect(video?.getAttribute("src")).toBe("/assets/demo/lumiere-demo-pi.mp4");
		expect(video?.getAttribute("poster")).toBe("/assets/demo/lumiere-demo-pi-poster.webp");
		await expect
			.element(statusbar.getByRole("button", { name: "Scroll to interactive TUI demo" }))
			.not.toBeInTheDocument();

		window.scrollTo({ top: 600, behavior: "instant" });
		window.dispatchEvent(new Event("scroll"));
		await expect
			.element(statusbar.getByRole("button", { name: "Toggle TUI file tree" }))
			.not.toBeInTheDocument();
	});

	it("toggles FileTreeNav on /docs via Tab, shows { / } pager in StatusBar, and highlights the active doc", async () => {
		await page.viewport(1280, 820);
		const onNavigate = vi.fn();
		await renderDocsShell(onNavigate);

		const statusbar = page.getByRole("contentinfo", { name: "Status bar" });
		await expect.element(statusbar.getByRole("button", { name: "Previous page" })).toBeDisabled();
		await statusbar.getByRole("button", { name: "Next page" }).click();
		expect(onNavigate).toHaveBeenCalledWith("/docs/getting-started/installation/");

		await expect
			.element(page.getByRole("complementary", { name: "Documentation navigation" }))
			.toBeVisible();
		await expect
			.element(
				page
					.getByRole("complementary", { name: "Documentation navigation" })
					.getByRole("link", { name: "Lumiere home" }),
			)
			.toHaveAttribute("href", "/");
		await expect
			.element(page.getByRole("link", { name: "Introduction" }))
			.toHaveAttribute("aria-current", "page");

		await statusbar.getByRole("button", { name: "Toggle file tree" }).click();
		await expect
			.element(page.getByRole("complementary", { name: "Documentation navigation" }))
			.not.toBeInTheDocument();
		await expect.element(page.getByRole("button", { name: "Show file tree" })).toBeVisible();

		await page.getByRole("button", { name: "Show file tree" }).click();
		await expect
			.element(page.getByRole("complementary", { name: "Documentation navigation" }))
			.toBeVisible();

		await userEvent.keyboard("{Tab}");
		await expect
			.element(page.getByRole("complementary", { name: "Documentation navigation" }))
			.not.toBeInTheDocument();
	});

	it("ignores global shortcuts when modifier keys are held or an input is focused", async () => {
		await page.viewport(1280, 820);
		await renderApp();

		await userEvent.keyboard("{Control>}/{/Control}");
		await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();

		const input = document.createElement("input");
		document.body.append(input);
		try {
			input.focus();
			await userEvent.keyboard("/");
			await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
			expect(input.value).toBe("/");
		} finally {
			input.remove();
		}
	});
});
