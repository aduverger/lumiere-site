export interface DocNavItem {
	readonly title: string;
	readonly href: string;
	readonly file: string;
	readonly section: string;
	readonly available: boolean;
}

export interface DocNavSection {
	readonly id: string;
	readonly title: string;
	readonly items: readonly DocNavItem[];
}

// Mirrors lumiere/docs/src/SUMMARY.md; pages marked available: false land in Phase 4.
export const DOCS_NAV: readonly DocNavSection[] = [
	{
		id: "getting-started",
		title: "Getting Started",
		items: [
			{
				title: "Introduction",
				href: "/docs",
				file: "introduction.md",
				section: "Getting Started",
				available: true,
			},
			{
				title: "Installation",
				href: "/docs/getting-started/installation",
				file: "getting-started/installation.md",
				section: "Getting Started",
				available: false,
			},
			{
				title: "Quick Start",
				href: "/docs/getting-started/quick-start",
				file: "getting-started/quick-start.md",
				section: "Getting Started",
				available: false,
			},
			{
				title: "Comparison",
				href: "/docs/comparison",
				file: "comparison.md",
				section: "Getting Started",
				available: false,
			},
		],
	},
	{
		id: "guide",
		title: "User Guide",
		items: [
			{
				title: "Review Targets & References",
				href: "/docs/guide/review-targets",
				file: "guide/review-targets.md",
				section: "User Guide",
				available: false,
			},
			{
				title: "Navigating Diffs",
				href: "/docs/guide/navigating-diffs",
				file: "guide/navigating-diffs.md",
				section: "User Guide",
				available: false,
			},
			{
				title: "Review Threads",
				href: "/docs/guide/review-threads",
				file: "guide/review-threads.md",
				section: "User Guide",
				available: false,
			},
			{
				title: "Coding Agents & Multiplexers",
				href: "/docs/guide/coding-agents",
				file: "guide/coding-agents.md",
				section: "User Guide",
				available: false,
			},
			{
				title: "Multi-Repository Workspaces",
				href: "/docs/guide/workspaces",
				file: "guide/workspaces.md",
				section: "User Guide",
				available: false,
			},
		],
	},
	{
		id: "reference",
		title: "Reference",
		items: [
			{
				title: "CLI Reference",
				href: "/docs/reference/cli",
				file: "reference/cli.md",
				section: "Reference",
				available: false,
			},
			{
				title: "Configuration & Themes",
				href: "/docs/reference/configuration",
				file: "reference/configuration.md",
				section: "Reference",
				available: false,
			},
			{
				title: "Keybindings",
				href: "/docs/reference/keybindings",
				file: "reference/keybindings.md",
				section: "Reference",
				available: false,
			},
		],
	},
	{
		id: "architecture",
		title: "Architecture & Internals",
		items: [
			{
				title: "Architecture & Core Primitives",
				href: "/docs/architecture/overview",
				file: "architecture/overview.md",
				section: "Architecture & Internals",
				available: false,
			},
			{
				title: "Diff Engine, Syntax & Rendering",
				href: "/docs/architecture/diff-and-rendering",
				file: "architecture/diff-and-rendering.md",
				section: "Architecture & Internals",
				available: false,
			},
			{
				title: "Threads, Storage & Agent Protocol",
				href: "/docs/architecture/threads-and-agents",
				file: "architecture/threads-and-agents.md",
				section: "Architecture & Internals",
				available: false,
			},
			{
				title: "Performance & Benchmarks",
				href: "/docs/architecture/performance",
				file: "architecture/performance.md",
				section: "Architecture & Internals",
				available: false,
			},
			{
				title: "Contributing & Testing",
				href: "/docs/architecture/contributing",
				file: "architecture/contributing.md",
				section: "Architecture & Internals",
				available: false,
			},
		],
	},
];

export interface SearchEntry {
	readonly title: string;
	readonly href: string;
	readonly section: string;
	readonly subtitle: string;
}

const ALL_NAV_ITEMS: readonly DocNavItem[] = DOCS_NAV.flatMap((section) => section.items);

function getAvailableDocItems(): readonly DocNavItem[] {
	return ALL_NAV_ITEMS.filter((item) => item.available);
}

function getSearchEntries(): readonly SearchEntry[] {
	return [
		{
			title: "Home",
			href: "/",
			section: "Site",
			subtitle: "Overview, install, and Lumiere primitives",
		},
		...getAvailableDocItems().map((item) => ({
			title: item.title,
			href: item.href,
			section: item.section,
			subtitle: item.file,
		})),
	];
}

export function filterSearchEntries(query: string): readonly SearchEntry[] {
	const normalized = query.trim().toLowerCase();
	const entries = getSearchEntries();
	if (!normalized) {
		return entries;
	}
	return entries.filter(
		(entry) =>
			entry.title.toLowerCase().includes(normalized) ||
			entry.section.toLowerCase().includes(normalized) ||
			entry.subtitle.toLowerCase().includes(normalized),
	);
}

export function normalizeDocPath(pathname: string): string {
	return pathname.endsWith("/") && pathname.length > 1 ? pathname.slice(0, -1) : pathname;
}

export function findAdjacentDocs(pathname: string): {
	readonly prev: DocNavItem | null;
	readonly next: DocNavItem | null;
} {
	const cleanPath = normalizeDocPath(pathname);
	const available = getAvailableDocItems();
	const index = available.findIndex((item) => item.href === cleanPath);
	if (index === -1) {
		return { prev: null, next: null };
	}
	return {
		prev: available[index - 1] ?? null,
		next: available[index + 1] ?? null,
	};
}
