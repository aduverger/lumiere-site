import { error } from "@sveltejs/kit";
import { loadDocBySlug } from "#lib/docs/content.server.ts";
import { getDocSlugs } from "#lib/docs/nav.ts";
import type { EntryGenerator, PageServerLoad } from "./$types";

export const entries: EntryGenerator = () => {
	return getDocSlugs().map((slug) => ({ slug }));
};

export const load: PageServerLoad = async ({ params }) => {
	const doc = await loadDocBySlug(params.slug);
	if (!doc) {
		error(404, "Documentation page not found");
	}
	return { doc };
};
