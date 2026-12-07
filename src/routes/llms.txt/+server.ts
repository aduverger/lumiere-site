import { loadDocsSummary } from "#lib/docs/content.server.ts";
import { buildLlmsTxt } from "#lib/seo.ts";
import type { RequestHandler } from "./$types";

export const prerender = true;

export const GET: RequestHandler = async () => {
	const sections = await loadDocsSummary();
	return new Response(buildLlmsTxt(sections), {
		headers: {
			"content-type": "text/plain; charset=utf-8",
		},
	});
};
