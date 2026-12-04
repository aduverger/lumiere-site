import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-svelte";
import { theme } from "$lib/theme/theme.svelte";
import Page from "./+page.svelte";

afterEach(() => {
	if (theme.mode !== "dark") {
		theme.toggle();
	}
	localStorage.clear();
});

describe("foundation page", () => {
	it("renders in Carbon dark mode by default and toggles to Warm Paper via keyboard and button", async () => {
		await render(Page);

		const toggleButton = page.getByRole("button", { name: /Carbon/i });
		await expect.element(toggleButton).toBeVisible();
		expect(document.documentElement.dataset.theme).not.toBe("light");

		await userEvent.keyboard("t");

		await expect.element(page.getByRole("button", { name: /Warm Paper/i })).toBeVisible();
		expect(document.documentElement.dataset.theme).toBe("light");

		await page.getByRole("button", { name: /Warm Paper/i }).click();

		await expect.element(page.getByRole("button", { name: /Carbon/i })).toBeVisible();
		expect(document.documentElement.dataset.theme).toBe("dark");
	});
});
