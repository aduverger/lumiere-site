import { describe, expect, it } from "vitest";
import { LUMIERE_PALETTES, toggleThemeMode } from "./palette";

describe("lumiere palette", () => {
	it("matches canonical brand hex tokens", () => {
		expect(LUMIERE_PALETTES.dark.ui.bg).toBe("#111418");
		expect(LUMIERE_PALETTES.dark.ui.textPrimary).toBe("#E9E5D8");
		expect(LUMIERE_PALETTES.dark.ui.accentBrand).toBe("#F0B849");

		expect(LUMIERE_PALETTES.light.ui.bg).toBe("#F5F3ED");
		expect(LUMIERE_PALETTES.light.ui.textPrimary).toBe("#292D30");
		expect(LUMIERE_PALETTES.light.ui.accentBrand).toBe("#B67B15");
	});

	it("toggles between dark and light", () => {
		expect(toggleThemeMode("dark")).toBe("light");
		expect(toggleThemeMode("light")).toBe("dark");
	});
});
