import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import svelte from "eslint-plugin-svelte";
import globals from "globals";
import tseslint from "typescript-eslint";
import svelteConfig from "./svelte.config.js";

const strictTypeCheckedRules = {
	"@typescript-eslint/await-thenable": "error",
	"@typescript-eslint/no-floating-promises": "error",
	"@typescript-eslint/no-misused-promises": "error",
	"@typescript-eslint/no-unnecessary-condition": "error",
	"@typescript-eslint/only-throw-error": "error",
	"@typescript-eslint/switch-exhaustiveness-check": "error",
};

export default defineConfig(
	{
		ignores: ["build/", ".svelte-kit/", "lumiere-brand/", "static/", "node_modules/"],
	},
	js.configs.recommended,
	...tseslint.configs.recommended,
	...svelte.configs.recommended,
	{
		languageOptions: {
			globals: {
				...globals.browser,
				...globals.node,
			},
		},
	},
	{
		files: ["src/**/*.ts"],
		ignores: ["src/**/*.svelte.ts"],
		languageOptions: {
			parser: tseslint.parser,
			parserOptions: {
				projectService: true,
				tsconfigRootDir: import.meta.dirname,
			},
		},
		rules: strictTypeCheckedRules,
	},
	{
		files: ["src/**/*.svelte", "src/**/*.svelte.ts"],
		languageOptions: {
			parserOptions: {
				projectService: true,
				tsconfigRootDir: import.meta.dirname,
				extraFileExtensions: [".svelte"],
				parser: tseslint.parser,
				svelteConfig,
			},
		},
		rules: {
			...strictTypeCheckedRules,
			"svelte/no-navigation-without-resolve": "off",
		},
	},
);
