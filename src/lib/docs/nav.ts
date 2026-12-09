export interface DocNavItem {
	readonly title: string;
	readonly href: string;
	readonly file: string;
	readonly section: string;
}

export interface DocNavSection {
	readonly id: string;
	readonly title: string;
	readonly items: readonly DocNavItem[];
}

export interface DocHeading {
	readonly id: string;
	readonly text: string;
	readonly level: 2 | 3;
}

export type DocBlock =
	| { readonly kind: "html"; readonly html: string }
	| { readonly kind: "install-tabs" };

export interface LoadedDoc {
	readonly item: DocNavItem;
	readonly description: string;
	readonly blocks: readonly DocBlock[];
	readonly toc: readonly DocHeading[];
	readonly prev: DocNavItem | null;
	readonly next: DocNavItem | null;
}

export interface SearchSection {
	readonly id: string;
	readonly heading: string;
	readonly body?: string;
}

export interface SearchEntry {
	readonly title: string;
	readonly href: string;
	readonly section: string;
	readonly sections?: readonly SearchSection[];
	readonly body?: string;
}

export interface SearchResult {
	readonly title: string;
	readonly href: string;
	readonly section: string;
	readonly snippet?: string;
}

export const DOCS_NAV: readonly DocNavSection[] = [
	{
		id: "getting-started",
		title: "Getting Started",
		items: [
			{
				title: "Introduction",
				href: "/docs/",
				file: "introduction.md",
				section: "Getting Started",
			},
			{
				title: "Installation",
				href: "/docs/getting-started/installation/",
				file: "getting-started/installation.md",
				section: "Getting Started",
			},
			{
				title: "Quick Start",
				href: "/docs/getting-started/quick-start/",
				file: "getting-started/quick-start.md",
				section: "Getting Started",
			},
			{
				title: "Comparison",
				href: "/docs/comparison/",
				file: "comparison.md",
				section: "Getting Started",
			},
		],
	},
	{
		id: "guide",
		title: "User Guide",
		items: [
			{
				title: "Review Targets & References",
				href: "/docs/guide/review-targets/",
				file: "guide/review-targets.md",
				section: "User Guide",
			},
			{
				title: "Navigating Diffs",
				href: "/docs/guide/navigating-diffs/",
				file: "guide/navigating-diffs.md",
				section: "User Guide",
			},
			{
				title: "Review Threads",
				href: "/docs/guide/review-threads/",
				file: "guide/review-threads.md",
				section: "User Guide",
			},
			{
				title: "Coding Agents & Multiplexers",
				href: "/docs/guide/coding-agents/",
				file: "guide/coding-agents.md",
				section: "User Guide",
			},
			{
				title: "Multi-Repository Workspaces",
				href: "/docs/guide/workspaces/",
				file: "guide/workspaces.md",
				section: "User Guide",
			},
		],
	},
	{
		id: "reference",
		title: "Reference",
		items: [
			{
				title: "CLI Reference",
				href: "/docs/reference/cli/",
				file: "reference/cli.md",
				section: "Reference",
			},
			{
				title: "Configuration & Themes",
				href: "/docs/reference/configuration/",
				file: "reference/configuration.md",
				section: "Reference",
			},
			{
				title: "Keybindings",
				href: "/docs/reference/keybindings/",
				file: "reference/keybindings.md",
				section: "Reference",
			},
		],
	},
	{
		id: "architecture",
		title: "Architecture & Internals",
		items: [
			{
				title: "Architecture & Core Primitives",
				href: "/docs/architecture/overview/",
				file: "architecture/overview.md",
				section: "Architecture & Internals",
			},
			{
				title: "Diff Engine, Syntax & Rendering",
				href: "/docs/architecture/diff-and-rendering/",
				file: "architecture/diff-and-rendering.md",
				section: "Architecture & Internals",
			},
			{
				title: "Threads, Storage & Agent Protocol",
				href: "/docs/architecture/threads-and-agents/",
				file: "architecture/threads-and-agents.md",
				section: "Architecture & Internals",
			},
			{
				title: "Performance & Benchmarks",
				href: "/docs/architecture/performance/",
				file: "architecture/performance.md",
				section: "Architecture & Internals",
			},
			{
				title: "Contributing & Testing",
				href: "/docs/architecture/contributing/",
				file: "architecture/contributing.md",
				section: "Architecture & Internals",
			},
		],
	},
];

export const ALL_DOCS: readonly DocNavItem[] = DOCS_NAV.flatMap((section) => section.items);

const DOCS_BY_FILE = new Map<string, DocNavItem>(ALL_DOCS.map((item) => [item.file, item]));
const DOCS_BY_HREF = new Map<string, DocNavItem>(
	ALL_DOCS.map((item) => [normalizeDocPath(item.href), item]),
);

export const HOME_SEARCH_ENTRY: SearchEntry = {
	title: "Home",
	href: "/",
	section: "Site",
	body: "Overview, install, and interactive TUI",
};

const DEFAULT_SEARCH_ENTRIES: readonly SearchEntry[] = [
	HOME_SEARCH_ENTRY,
	...ALL_DOCS.map((item) => ({
		title: item.title,
		href: item.href,
		section: item.section,
	})),
];

export function normalizeDocPath(pathname: string): string {
	return pathname.endsWith("/") && pathname.length > 1 ? pathname.slice(0, -1) : pathname;
}

export function findDocByFile(file: string): DocNavItem | null {
	return DOCS_BY_FILE.get(file) ?? null;
}

export function findDocByHref(pathname: string): DocNavItem | null {
	return DOCS_BY_HREF.get(normalizeDocPath(pathname)) ?? null;
}

export function getDocSlugs(): readonly string[] {
	return ALL_DOCS.map((item) => normalizeDocPath(item.href))
		.filter((href) => href !== "/docs")
		.map((href) => href.slice("/docs/".length));
}

export function findAdjacentDocs(pathname: string): {
	readonly prev: DocNavItem | null;
	readonly next: DocNavItem | null;
} {
	const cleanPath = normalizeDocPath(pathname);
	const index = ALL_DOCS.findIndex((item) => normalizeDocPath(item.href) === cleanPath);
	if (index === -1) {
		return { prev: null, next: null };
	}
	return {
		prev: ALL_DOCS[index - 1] ?? null,
		next: ALL_DOCS[index + 1] ?? null,
	};
}

function extractBodySnippet(body: string, matchIndex: number, matchLength: number): string {
	const radius = 38;
	const rawStart = Math.max(0, matchIndex - radius);
	const rawEnd = Math.min(body.length, matchIndex + matchLength + radius);
	const start = rawStart > 0 ? body.indexOf(" ", rawStart) + 1 : 0;
	const safeStart = start > 0 && start < matchIndex ? start : rawStart;
	const endSpace = rawEnd < body.length ? body.lastIndexOf(" ", rawEnd) : body.length;
	const safeEnd = endSpace > matchIndex + matchLength ? endSpace : rawEnd;
	const prefix = safeStart > 0 ? "…" : "";
	const suffix = safeEnd < body.length ? "…" : "";
	return `${prefix}${body.slice(safeStart, safeEnd).trim()}${suffix}`;
}

interface ScoredSearchResult {
	readonly score: number;
	readonly order: number;
	readonly result: SearchResult;
}

function scoreSearchEntry(
	entry: SearchEntry,
	normalized: string,
	order: number,
): ScoredSearchResult | null {
	const titleLower = entry.title.toLowerCase();
	if (titleLower === normalized) {
		return { score: 100, order, result: toSearchResult(entry) };
	}
	if (titleLower.startsWith(normalized)) {
		return { score: 90, order, result: toSearchResult(entry) };
	}
	if (titleLower.includes(normalized)) {
		return { score: 80, order, result: toSearchResult(entry) };
	}

	const matchedHeading = entry.sections?.find((section) =>
		section.heading.toLowerCase().includes(normalized),
	);
	if (matchedHeading) {
		return {
			score: 70,
			order,
			result: {
				title: entry.title,
				href: `${entry.href}#${matchedHeading.id}`,
				section: entry.section,
				snippet: `§ ${matchedHeading.heading}`,
			},
		};
	}

	if (entry.section.toLowerCase().includes(normalized)) {
		return { score: 60, order, result: toSearchResult(entry) };
	}

	if (entry.body) {
		const bodyLower = entry.body.toLowerCase();
		const bodyIndex = bodyLower.indexOf(normalized);
		if (bodyIndex !== -1) {
			return {
				score: 50,
				order,
				result: {
					title: entry.title,
					href: entry.href,
					section: entry.section,
					snippet: extractBodySnippet(entry.body, bodyIndex, normalized.length),
				},
			};
		}
	}

	if (entry.sections) {
		for (const section of entry.sections) {
			if (!section.body) {
				continue;
			}
			const bodyIndex = section.body.toLowerCase().indexOf(normalized);
			if (bodyIndex !== -1) {
				return {
					score: 50,
					order,
					result: {
						title: entry.title,
						href: `${entry.href}#${section.id}`,
						section: entry.section,
						snippet: extractBodySnippet(section.body, bodyIndex, normalized.length),
					},
				};
			}
		}
	}

	return null;
}

function toSearchResult(entry: SearchEntry): SearchResult {
	return {
		title: entry.title,
		href: entry.href,
		section: entry.section,
	};
}

export function filterSearchEntries(
	query: string,
	entries: readonly SearchEntry[] = DEFAULT_SEARCH_ENTRIES,
): readonly SearchResult[] {
	const normalized = query.trim().toLowerCase();
	if (!normalized) {
		return entries.map(toSearchResult);
	}

	const scored: ScoredSearchResult[] = [];
	for (const [order, entry] of entries.entries()) {
		const match = scoreSearchEntry(entry, normalized, order);
		if (match) {
			scored.push(match);
		}
	}
	scored.sort((a, b) => b.score - a.score || a.order - b.order);
	return scored.map((item) => item.result);
}
