import { describe, expect, it } from "vitest";
import { filterSearchEntries, normalizeDocPath } from "./nav.ts";

describe("docs navigation and search", () => {
	it("filters search entries by title, section, or file path", () => {
		const all = filterSearchEntries("");
		expect(all.length).toBeGreaterThanOrEqual(2);

		const intro = filterSearchEntries("intro");
		expect(intro.some((entry) => entry.href === "/docs")).toBe(true);
		expect(intro.every((entry) => entry.href !== "/")).toBe(true);

		expect(filterSearchEntries("no-such-page-xyz")).toEqual([]);
	});

	it("normalizes trailing slashes while preserving the root path", () => {
		expect(normalizeDocPath("/")).toBe("/");
		expect(normalizeDocPath("/docs/")).toBe("/docs");
		expect(normalizeDocPath("/docs/guide/review-threads/")).toBe("/docs/guide/review-threads");
	});
});
