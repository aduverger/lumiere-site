import { createRawSnippet, mount, unmount } from "svelte";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-svelte";
import { theme } from "#lib/theme/theme.svelte.ts";
import Layout from "./+layout.svelte";
import Page from "./+page.svelte";

function renderApp() {
	const children = createRawSnippet(() => ({
		render: () => "<div></div>",
		setup: (target) => {
			const instance = mount(Page, { target });
			return () => {
				void unmount(instance);
			};
		},
	}));
	return render(Layout, { children });
}

afterEach(() => {
	document.documentElement.dataset.theme = "dark";
	theme.syncFromDocument();
	localStorage.clear();
});

describe("foundation page", () => {
	it("defaults to Carbon dark, persists theme toggles via keyboard and button, and swaps brand artwork and surface tokens", async () => {
		await renderApp();

		await expect.element(page.getByRole("button", { name: /Carbon/i })).toBeVisible();
		await expect
			.element(page.getByRole("img", { name: "lumiere" }))
			.toHaveAttribute("src", "/brand/logo-wordmark-dark.svg");
		expect(getComputedStyle(document.documentElement).backgroundColor).toBe("rgb(17, 20, 24)");

		await userEvent.keyboard("t");

		await expect.element(page.getByRole("button", { name: /Warm Paper/i })).toBeVisible();
		await expect
			.element(page.getByRole("img", { name: "lumiere" }))
			.toHaveAttribute("src", "/brand/logo-wordmark-light.svg");
		expect(document.documentElement.dataset.theme).toBe("light");
		expect(localStorage.getItem("lumiere-theme")).toBe("light");
		expect(getComputedStyle(document.documentElement).backgroundColor).toBe("rgb(245, 243, 237)");

		await page.getByRole("button", { name: /Warm Paper/i }).click();

		await expect.element(page.getByRole("button", { name: /Carbon/i })).toBeVisible();
		expect(document.documentElement.dataset.theme).toBe("dark");
		expect(localStorage.getItem("lumiere-theme")).toBe("dark");
		expect(getComputedStyle(document.documentElement).backgroundColor).toBe("rgb(17, 20, 24)");
	});

	it("syncs to pre-set Warm Paper theme after mount and updates the wordmark SVG", async () => {
		document.documentElement.dataset.theme = "light";
		expect(theme.mode).toBe("dark");

		await renderApp();

		await expect.element(page.getByRole("button", { name: /Warm Paper/i })).toBeVisible();
		await expect
			.element(page.getByRole("img", { name: "lumiere" }))
			.toHaveAttribute("src", "/brand/logo-wordmark-light.svg");
		expect(getComputedStyle(document.documentElement).backgroundColor).toBe("rgb(245, 243, 237)");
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
