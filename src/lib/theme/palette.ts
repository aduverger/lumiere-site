export type ThemeMode = "dark" | "light";

interface ThemeSwatch {
	readonly name: string;
	readonly token: string;
	readonly hex: string;
}

interface ThemeProfile {
	readonly mode: ThemeMode;
	readonly label: string;
	readonly canvasHex: string;
	readonly swatches: readonly ThemeSwatch[];
}

export const THEME_PROFILES: Record<ThemeMode, ThemeProfile> = {
	dark: {
		mode: "dark",
		label: "Carbon",
		canvasHex: "#111418",
		swatches: [
			{ name: "Canvas", token: "--bg", hex: "#111418" },
			{ name: "Code", token: "--surface-code", hex: "#181C22" },
			{ name: "Ink", token: "--text-primary", hex: "#E9E5D8" },
			{ name: "Amber", token: "--accent-brand", hex: "#F0B849" },
			{ name: "Added", token: "--added", hex: "#82B886" },
			{ name: "Deleted", token: "--deleted", hex: "#E0726E" },
		],
	},
	light: {
		mode: "light",
		label: "Warm Paper",
		canvasHex: "#F5F3ED",
		swatches: [
			{ name: "Canvas", token: "--bg", hex: "#F5F3ED" },
			{ name: "Code", token: "--surface-code", hex: "#ECE8DE" },
			{ name: "Ink", token: "--text-primary", hex: "#292D30" },
			{ name: "Amber", token: "--accent-brand", hex: "#B67B15" },
			{ name: "Added", token: "--added", hex: "#2E7239" },
			{ name: "Deleted", token: "--deleted", hex: "#B83B37" },
		],
	},
};

export function toggleThemeMode(mode: ThemeMode): ThemeMode {
	return mode === "dark" ? "light" : "dark";
}
