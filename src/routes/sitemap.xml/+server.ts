import { ALL_DOCS } from "#lib/docs/nav.ts";
import { buildSitemapXml } from "#lib/seo.ts";
import type { RequestHandler } from "./$types";

export const prerender = true;

export const GET: RequestHandler = () => {
	const xml = buildSitemapXml(["/", ...ALL_DOCS.map((item) => item.href)]);
	return new Response(xml, {
		headers: {
			"content-type": "application/xml; charset=utf-8",
		},
	});
};
