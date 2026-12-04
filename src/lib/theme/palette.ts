export type ThemeMode = "dark" | "light";

interface ThemeProfile {
	readonly mode: ThemeMode;
	readonly label: string;
}

export const THEME_PROFILES: Record<ThemeMode, ThemeProfile> = {
	dark: {
		mode: "dark",
		label: "Carbon",
	},
	light: {
		mode: "light",
		label: "Warm Paper",
	},
};

export function toggleThemeMode(mode: ThemeMode): ThemeMode {
	return mode === "dark" ? "light" : "dark";
}
