import { describe, expect, it } from "vitest";
import { THEME_PROFILES, toggleThemeMode } from "./palette";

describe("lumiere palette", () => {
	it("matches canonical brand hex tokens", () => {
		expect(THEME_PROFILES.dark.canvasHex).toBe("#111418");
		expect(THEME_PROFILES.light.canvasHex).toBe("#F5F3ED");
	});

	it("toggles between dark and light", () => {
		expect(toggleThemeMode("dark")).toBe("light");
		expect(toggleThemeMode("light")).toBe("dark");
	});
});
