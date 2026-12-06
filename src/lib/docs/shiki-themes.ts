import type { ThemeRegistration } from "shiki";

// 1:1 mirror of src/lib/styles/tokens.css (and lumiere/src/ui/theme.rs).
const COLORS = {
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
} as const;

export const LUMIERE_DARK_THEME: ThemeRegistration = {
	name: "lumiere-dark",
	type: "dark",
	colors: {
		"editor.background": COLORS.bg,
		"editor.foreground": COLORS.fg,
	},
	tokenColors: [
		{
			scope: ["comment", "punctuation.definition.comment"],
			settings: { foreground: COLORS.comment, fontStyle: "italic" },
		},
		{
			scope: ["keyword", "storage", "storage.type", "storage.modifier"],
			settings: { foreground: COLORS.keyword },
		},
		{
			scope: ["keyword.operator", "punctuation.accessor"],
			settings: { foreground: COLORS.operator },
		},
		{
			scope: ["string", "punctuation.definition.string", "meta.embedded.line"],
			settings: { foreground: COLORS.string },
		},
		{
			scope: ["constant.numeric", "constant.language", "constant.character.escape"],
			settings: { foreground: COLORS.number },
		},
		{
			scope: ["entity.name.function", "support.function", "meta.function-call.generic"],
			settings: { foreground: COLORS.func },
		},
		{
			scope: ["entity.name.function.macro", "support.macro", "meta.macro"],
			settings: { foreground: COLORS.macro },
		},
		{
			scope: ["entity.name.type", "support.type", "entity.other.inherited-class", "support.class"],
			settings: { foreground: COLORS.type },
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
			settings: { foreground: COLORS.member },
		},
		{
			scope: ["entity.name.namespace", "entity.name.module", "support.module"],
			settings: { foreground: COLORS.module },
		},
		{
			scope: ["entity.name.tag"],
			settings: { foreground: COLORS.tag },
		},
		{
			scope: ["entity.other.attribute-name", "variable.parameter", "variable.other.option"],
			settings: { foreground: COLORS.attribute },
		},
		{
			scope: ["entity.name.label", "storage.modifier.lifetime", "entity.name.lifetime"],
			settings: { foreground: COLORS.label },
		},
		{
			scope: ["punctuation", "meta.brace"],
			settings: { foreground: COLORS.punctuation },
		},
	],
};
