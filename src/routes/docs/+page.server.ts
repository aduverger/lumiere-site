import { error } from "@sveltejs/kit";
import { loadDocByHref } from "#lib/docs/content.server.ts";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => {
	const doc = await loadDocByHref("/docs");
	if (!doc) {
		error(404, "Documentation page not found");
	}
	return { doc };
};
