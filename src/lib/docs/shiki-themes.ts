import type { ThemeRegistration } from "shiki";

interface LumiereSyntaxColors {
	readonly bg: string;
	readonly fg: string;
	readonly comment: string;
	readonly keyword: string;
	readonly string: string;
	readonly number: string;
	readonly func: string;
	readonly macro: string;
	readonly type: string;
	readonly member: string;
	readonly module: string;
	readonly operator: string;
	readonly tag: string;
	readonly attribute: string;
	readonly label: string;
	readonly punctuation: string;
}

function buildLumiereShikiTheme(
	name: string,
	type: "dark" | "light",
	colors: LumiereSyntaxColors,
): ThemeRegistration {
	return {
		name,
		type,
		colors: {
			"editor.background": colors.bg,
			"editor.foreground": colors.fg,
		},
		tokenColors: [
			{
				scope: ["comment", "punctuation.definition.comment"],
				settings: { foreground: colors.comment, fontStyle: "italic" },
			},
			{
				scope: ["keyword", "storage", "storage.type", "storage.modifier"],
				settings: { foreground: colors.keyword },
			},
			{
				scope: ["keyword.operator", "punctuation.accessor"],
				settings: { foreground: colors.operator },
			},
			{
				scope: ["string", "punctuation.definition.string", "meta.embedded.line"],
				settings: { foreground: colors.string },
			},
			{
				scope: ["constant.numeric", "constant.language", "constant.character.escape"],
				settings: { foreground: colors.number },
			},
			{
				scope: ["entity.name.function", "support.function", "meta.function-call.generic"],
				settings: { foreground: colors.func },
			},
			{
				scope: ["entity.name.function.macro", "support.macro", "meta.macro"],
				settings: { foreground: colors.macro },
			},
			{
				scope: [
					"entity.name.type",
					"support.type",
					"entity.other.inherited-class",
					"support.class",
				],
				settings: { foreground: colors.type },
			},
			{
				scope: [
					"variable.other.property",
					"variable.other.member",
					"meta.object-literal.key",
					"support.type.property-name.json",
					"entity.name.section.group-title.ini",
					"keyword.other.definition.ini",
				],
				settings: { foreground: colors.member },
			},
			{
				scope: ["entity.name.namespace", "entity.name.module", "support.module"],
				settings: { foreground: colors.module },
			},
			{
				scope: ["entity.name.tag"],
				settings: { foreground: colors.tag },
			},
			{
				scope: ["entity.other.attribute-name", "variable.parameter", "variable.other.option"],
				settings: { foreground: colors.attribute },
			},
			{
				scope: ["entity.name.label", "storage.modifier.lifetime", "entity.name.lifetime"],
				settings: { foreground: colors.label },
			},
			{
				scope: ["punctuation", "meta.brace"],
				settings: { foreground: colors.punctuation },
			},
		],
	};
}

// 1:1 mirror of src/lib/styles/tokens.css (and lumiere/src/ui/theme.rs).
export const LUMIERE_DARK_THEME = buildLumiereShikiTheme("lumiere-dark", "dark", {
	bg: "#181c22",
	fg: "#e9e5d8",
	comment: "#7d8590",
	keyword: "#f27b74",
	string: "#9ecbff",
	number: "#79c0ff",
	func: "#cfa8fa",
	macro: "#68c4c4",
	type: "#e6bd6a",
	member: "#94c6f5",
	module: "#e5b973",
	operator: "#f27b74",
	tag: "#88d695",
	attribute: "#8ec2f0",
	label: "#f0a07e",
	punctuation: "#c8c5bc",
});

export const LUMIERE_LIGHT_THEME = buildLumiereShikiTheme("lumiere-light", "light", {
	bg: "#ece8de",
	fg: "#292d30",
	comment: "#6e7378",
	keyword: "#c22e37",
	string: "#1c4d8c",
	number: "#0e57a6",
	func: "#7546c7",
	macro: "#1e6b47",
	type: "#96550b",
	member: "#0e57a6",
	module: "#96550b",
	operator: "#c22e37",
	tag: "#1f6e3d",
	attribute: "#0e57a6",
	label: "#a84f0c",
	punctuation: "#54585b",
});
