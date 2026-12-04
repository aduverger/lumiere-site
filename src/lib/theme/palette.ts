export type ThemeMode = "dark" | "light";

interface ThemeUiPalette {
	readonly bg: string;
	readonly surfaceCode: string;
	readonly surfaceRaised: string;
	readonly selectionBg: string;
	readonly border: string;
	readonly borderSubtle: string;
	readonly borderFocused: string;
	readonly textPrimary: string;
	readonly textSecondary: string;
	readonly textMuted: string;
	readonly lineNumber: string;
	readonly accent: string;
	readonly accentBrand: string;
	readonly accentMuted: string;
	readonly inlineCodeFg: string;
	readonly added: string;
	readonly modified: string;
	readonly deleted: string;
	readonly searchMatchBg: string;
	readonly searchCurrentBg: string;
	readonly searchCurrentFg: string;
}

interface ThemeDiffPalette {
	readonly addedBg: string;
	readonly addedGutterBg: string;
	readonly addedGutterFg: string;
	readonly deletedBg: string;
	readonly deletedGutterBg: string;
	readonly deletedGutterFg: string;
	readonly contextBg: string;
	readonly emptyPlaceholderFg: string;
	readonly addedWordBg: string;
	readonly deletedWordBg: string;
	readonly selectionTint: string;
}

interface ThemeSyntaxPalette {
	readonly comment: string;
	readonly keyword: string;
	readonly string: string;
	readonly number: string;
	readonly function: string;
	readonly functionMacro: string;
	readonly type: string;
	readonly variableBuiltin: string;
	readonly variableMember: string;
	readonly module: string;
	readonly operator: string;
	readonly tag: string;
	readonly attribute: string;
	readonly label: string;
	readonly punctuation: string;
}

interface LumierePalette {
	readonly mode: ThemeMode;
	readonly label: string;
	readonly ui: ThemeUiPalette;
	readonly diff: ThemeDiffPalette;
	readonly syntax: ThemeSyntaxPalette;
}

// Mirrors lumiere-dark and lumiere-light in lumiere/src/ui/theme.rs.
export const LUMIERE_PALETTES: Record<ThemeMode, LumierePalette> = {
	dark: {
		mode: "dark",
		label: "Carbon",
		ui: {
			bg: "#111418",
			surfaceCode: "#181C22",
			surfaceRaised: "#1F242B",
			selectionBg: "#2D291E",
			border: "#444C58",
			borderSubtle: "#252B34",
			borderFocused: "#896C32",
			textPrimary: "#E9E5D8",
			textSecondary: "#CDC9BD",
			textMuted: "#90969F",
			lineNumber: "#686E78",
			accent: "#F0B849",
			accentBrand: "#F0B849",
			accentMuted: "#B89040",
			inlineCodeFg: "#D4B26E",
			added: "#82B886",
			modified: "#F0B849",
			deleted: "#E0726E",
			searchMatchBg: "#3D3118",
			searchCurrentBg: "#F0B849",
			searchCurrentFg: "#111418",
		},
		diff: {
			addedBg: "#17241B",
			addedGutterBg: "#1F3626",
			addedGutterFg: "#82B886",
			deletedBg: "#26181A",
			deletedGutterBg: "#3D2124",
			deletedGutterFg: "#E0726E",
			contextBg: "#181C22",
			emptyPlaceholderFg: "#232830",
			addedWordBg: "#24422C",
			deletedWordBg: "#4A2326",
			selectionTint: "#8C6D32",
		},
		syntax: {
			comment: "#7D8590",
			keyword: "#F27B74",
			string: "#9ECBFF",
			number: "#79C0FF",
			function: "#CFA8FA",
			functionMacro: "#68C4C4",
			type: "#E6BD6A",
			variableBuiltin: "#F27B74",
			variableMember: "#94C6F5",
			module: "#E5B973",
			operator: "#F27B74",
			tag: "#88D695",
			attribute: "#8EC2F0",
			label: "#F0A07E",
			punctuation: "#C8C5BC",
		},
	},
	light: {
		mode: "light",
		label: "Warm Paper",
		ui: {
			bg: "#F5F3ED",
			surfaceCode: "#ECE8DE",
			surfaceRaised: "#E9E4D8",
			selectionBg: "#E6DECD",
			border: "#C0B9AA",
			borderSubtle: "#DDD7C9",
			borderFocused: "#B67B15",
			textPrimary: "#292D30",
			textSecondary: "#54585B",
			textMuted: "#707375",
			lineNumber: "#929490",
			accent: "#8E5E0C",
			accentBrand: "#B67B15",
			accentMuted: "#B67B15",
			inlineCodeFg: "#85560A",
			added: "#2E7239",
			modified: "#94610B",
			deleted: "#B83B37",
			searchMatchBg: "#F0DCA8",
			searchCurrentBg: "#94610B",
			searchCurrentFg: "#F5F3ED",
		},
		diff: {
			addedBg: "#E6F0E4",
			addedGutterBg: "#CBE0C7",
			addedGutterFg: "#265E2F",
			deletedBg: "#F7E5E3",
			deletedGutterBg: "#EFCBC7",
			deletedGutterFg: "#9B2C29",
			contextBg: "#ECE8DE",
			emptyPlaceholderFg: "#DFDAD0",
			addedWordBg: "#C5DEC0",
			deletedWordBg: "#EBC3BE",
			selectionTint: "#C9A45C",
		},
		syntax: {
			comment: "#6E7378",
			keyword: "#C22E37",
			string: "#1C4D8C",
			number: "#0E57A6",
			function: "#7546C7",
			functionMacro: "#1E6B47",
			type: "#96550B",
			variableBuiltin: "#C22E37",
			variableMember: "#0E57A6",
			module: "#96550B",
			operator: "#C22E37",
			tag: "#1F6E3D",
			attribute: "#0E57A6",
			label: "#A84F0C",
			punctuation: "#54585B",
		},
	},
};

export function toggleThemeMode(mode: ThemeMode): ThemeMode {
	return mode === "dark" ? "light" : "dark";
}
