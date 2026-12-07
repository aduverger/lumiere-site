import { describe, expect, it } from "vitest";
import {
	buildLlmsTxt,
	buildSitemapXml,
	canonicalUrl,
	HOME_DESCRIPTION,
	HOME_JSON_LD,
	serializeJsonLd,
} from "./seo.ts";

describe("SEO utilities", () => {
	it("normalizes canonical URLs with trailing slashes", () => {
		expect(canonicalUrl("/")).toBe("https://lumiere.computer/");
		expect(canonicalUrl("/docs")).toBe("https://lumiere.computer/docs/");
		expect(canonicalUrl("/docs/comparison/")).toBe("https://lumiere.computer/docs/comparison/");
		expect(canonicalUrl("docs/guide/review-threads")).toBe(
			"https://lumiere.computer/docs/guide/review-threads/",
		);
	});

	it("builds a valid XML sitemap with escaped canonical URLs", () => {
		const xml = buildSitemapXml(["/", "/docs/", "/docs/guide/review-threads/"]);
		expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
		expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
		expect(xml).toContain("<loc>https://lumiere.computer/</loc>");
		expect(xml).toContain("<loc>https://lumiere.computer/docs/</loc>");
		expect(xml).toContain("<loc>https://lumiere.computer/docs/guide/review-threads/</loc>");
	});

	it("builds llms.txt with project overview and section links", () => {
		const text = buildLlmsTxt([
			{
				title: "Getting Started",
				items: [
					{
						title: "Introduction",
						href: "/docs/",
						description: "Overview of Lumiere.",
					},
				],
			},
		]);

		expect(text).toContain("# Lumiere");
		expect(text).toContain(`> ${HOME_DESCRIPTION}`);
		expect(text).toContain("## Getting Started");
		expect(text).toContain(
			"- [Introduction](https://lumiere.computer/docs/): Overview of Lumiere.",
		);
	});

	it("emits valid SoftwareApplication JSON-LD and escapes closing tags", () => {
		const parsed = JSON.parse(HOME_JSON_LD) as Record<string, unknown>;
		expect(parsed["@type"]).toBe("SoftwareApplication");
		expect(parsed.name).toBe("Lumiere");
		expect(parsed.url).toBe("https://lumiere.computer/");
		expect(parsed.description).toBe(HOME_DESCRIPTION);
		expect(serializeJsonLd({ note: "</script>" })).not.toContain("</script>");
	});
});
