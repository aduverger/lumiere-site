import { describe, expect, it } from "vitest";
import { filterSearchEntries, findAdjacentDocs } from "./nav.ts";

describe("docs navigation and search", () => {
	it("filters search entries by title, section, or file path", () => {
		const all = filterSearchEntries("");
		expect(all.length).toBeGreaterThanOrEqual(2);

		const intro = filterSearchEntries("intro");
		expect(intro.some((entry) => entry.href === "/docs")).toBe(true);
		expect(intro.every((entry) => entry.href !== "/")).toBe(true);

		expect(filterSearchEntries("no-such-page-xyz")).toEqual([]);
	});

	it("normalizes trailing slashes when looking up adjacent docs", () => {
		expect(findAdjacentDocs("/docs/")).toEqual({ prev: null, next: null });
		expect(findAdjacentDocs("/unknown")).toEqual({ prev: null, next: null });
	});
});
