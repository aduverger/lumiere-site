import { type ThemeMode, toggleThemeMode } from "./palette";

const THEME_STORAGE_KEY = "lumiere-theme";

function readInitialTheme(): ThemeMode {
	if (typeof document === "undefined") {
		return "dark";
	}
	return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function applyThemeToDocument(mode: ThemeMode): void {
	if (typeof document === "undefined") {
		return;
	}
	document.documentElement.dataset.theme = mode;
	try {
		localStorage.setItem(THEME_STORAGE_KEY, mode);
	} catch {
		// Ignore storage errors in restricted contexts.
	}
}

class ThemeController {
	mode = $state<ThemeMode>(readInitialTheme());

	toggle(): void {
		this.mode = toggleThemeMode(this.mode);
		applyThemeToDocument(this.mode);
	}
}

export const theme = new ThemeController();
