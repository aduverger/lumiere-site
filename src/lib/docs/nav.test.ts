import { describe, expect, it } from "vitest";
import {
	ALL_DOCS,
	filterSearchEntries,
	findAdjacentDocs,
	getDocSlugs,
	normalizeDocPath,
	type SearchEntry,
} from "./nav.ts";

describe("docs navigation and search", () => {
	it("exposes all 17 docs and 16 nested slugs with contiguous prev/next links", () => {
		expect(ALL_DOCS).toHaveLength(17);
		expect(getDocSlugs()).toHaveLength(16);

		const introAdjacent = findAdjacentDocs("/docs");
		expect(introAdjacent.prev).toBeNull();
		expect(introAdjacent.next?.href).toBe("/docs/getting-started/installation/");

		const lastDoc = ALL_DOCS[ALL_DOCS.length - 1];
		expect(lastDoc?.href).toBe("/docs/architecture/contributing/");
		const lastAdjacent = findAdjacentDocs("/docs/architecture/contributing/");
		expect(lastAdjacent.prev?.href).toBe("/docs/architecture/performance/");
		expect(lastAdjacent.next).toBeNull();
	});

	it("ranks title matches ahead of heading and body matches and builds deep links", () => {
		const corpus: readonly SearchEntry[] = [
			{
				title: "Configuration & Themes",
				href: "/docs/reference/configuration",
				section: "Reference",
				sections: [
					{
						id: "built-in-themes",
						heading: "Built-in themes",
						body: "Theme names are case-insensitive and include catppuccin-mocha.",
					},
				],
			},
			{
				title: "CLI Reference",
				href: "/docs/reference/cli",
				section: "Reference",
				sections: [{ id: "global-options", heading: "Global options" }],
				body: "Override the color theme with --theme catppuccin-mocha before diff.",
			},
		];

		const titleHit = filterSearchEntries("configuration", corpus);
		expect(titleHit[0]?.href).toBe("/docs/reference/configuration");

		const headingHit = filterSearchEntries("built-in themes", corpus);
		expect(headingHit[0]?.href).toBe("/docs/reference/configuration#built-in-themes");
		expect(headingHit[0]?.snippet).toBe("§ Built-in themes");

		const bodyHit = filterSearchEntries("catppuccin-mocha", corpus);
		expect(bodyHit).toHaveLength(2);
		expect(bodyHit[0]?.href).toBe("/docs/reference/configuration#built-in-themes");
		expect(bodyHit[0]?.snippet).toContain("catppuccin-mocha");
		expect(bodyHit[1]?.href).toBe("/docs/reference/cli");
		expect(bodyHit[1]?.snippet).toContain("catppuccin-mocha");

		expect(filterSearchEntries("no-such-page-xyz", corpus)).toEqual([]);
	});

	it("normalizes trailing slashes while preserving the root path", () => {
		expect(normalizeDocPath("/")).toBe("/");
		expect(normalizeDocPath("/docs/")).toBe("/docs");
		expect(normalizeDocPath("/docs/guide/review-threads/")).toBe("/docs/guide/review-threads");
	});
});
