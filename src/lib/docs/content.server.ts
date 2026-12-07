import type { LlmsDocSection } from "../seo.ts";
import { type RenderedDocContent, renderDocMarkdown } from "./markdown.ts";
import {
	ALL_DOCS,
	DOCS_NAV,
	type DocNavItem,
	findAdjacentDocs,
	findDocByHref,
	HOME_SEARCH_ENTRY,
	type LoadedDoc,
	type SearchEntry,
} from "./nav.ts";

const RAW_DOC_MODULES = import.meta.glob<string>("../../content/docs/**/*.md", {
	query: "?raw",
	import: "default",
	eager: true,
});

const DOC_CONTENT_PREFIX = "../../content/docs/";

const RAW_DOCS_BY_FILE = new Map<string, string>(
	Object.entries(RAW_DOC_MODULES).map(([modulePath, source]) => [
		modulePath.slice(DOC_CONTENT_PREFIX.length),
		source,
	]),
);

const renderedCache = new Map<string, Promise<RenderedDocContent>>();
let searchIndexCache: Promise<readonly SearchEntry[]> | undefined;

function getRenderedDoc(item: DocNavItem): Promise<RenderedDocContent> {
	const cached = renderedCache.get(item.file);
	if (cached) {
		return cached;
	}
	const raw = RAW_DOCS_BY_FILE.get(item.file);
	if (raw === undefined) {
		throw new Error(`Missing documentation source file: src/content/docs/${item.file}`);
	}
	const promise = renderDocMarkdown(raw, item.file);
	renderedCache.set(item.file, promise);
	return promise;
}

export async function loadDocByHref(href: string): Promise<LoadedDoc | null> {
	const item = findDocByHref(href);
	if (!item) {
		return null;
	}
	const rendered = await getRenderedDoc(item);
	const { prev, next } = findAdjacentDocs(item.href);
	return {
		item,
		description: rendered.description,
		blocks: rendered.blocks,
		toc: rendered.toc,
		prev,
		next,
	};
}

export function loadDocBySlug(slug: string): Promise<LoadedDoc | null> {
	const cleanSlug = slug.replace(/^\/+|\/+$/g, "");
	const href = cleanSlug ? `/docs/${cleanSlug}` : "/docs";
	return loadDocByHref(href);
}

export function loadSearchIndex(): Promise<readonly SearchEntry[]> {
	if (!searchIndexCache) {
		searchIndexCache = Promise.all(
			ALL_DOCS.map(async (item): Promise<SearchEntry> => {
				const rendered = await getRenderedDoc(item);
				return {
					title: item.title,
					href: item.href,
					section: item.section,
					subtitle: item.file,
					headings: rendered.toc.map((heading) => ({
						id: heading.id,
						text: heading.text,
					})),
					body: rendered.plainText,
				};
			}),
		).then((docEntries) => [HOME_SEARCH_ENTRY, ...docEntries]);
	}
	return searchIndexCache;
}

export function loadDocsSummary(): Promise<readonly LlmsDocSection[]> {
	return Promise.all(
		DOCS_NAV.map(async (section): Promise<LlmsDocSection> => {
			const items = await Promise.all(
				section.items.map(async (item) => {
					const rendered = await getRenderedDoc(item);
					return {
						title: item.title,
						href: item.href,
						description: rendered.description,
					};
				}),
			);
			return {
				title: section.title,
				items,
			};
		}),
	);
}
