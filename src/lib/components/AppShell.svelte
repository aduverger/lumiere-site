<script lang="ts">
import { onMount, type Snippet } from "svelte";
import { findAdjacentDocs, type SearchEntry } from "#lib/docs/nav.ts";
import {
	classifyShortcut,
	isEditableElement,
	isInteractiveElement,
} from "#lib/keyboard/shortcuts.ts";
import { shell } from "#lib/shell/shell.svelte.ts";
import { THEME_PROFILES } from "#lib/theme/palette.ts";
import { theme } from "#lib/theme/theme.svelte.ts";
import CommandModal from "./CommandModal.svelte";
import Kbd from "./Kbd.svelte";
import StatusBar from "./StatusBar.svelte";

interface Props {
	currentPath: string;
	searchEntries?: readonly SearchEntry[];
	onNavigate: (href: string) => void;
	children: Snippet;
}

const { currentPath, searchEntries, onNavigate, children }: Props = $props();

const currentProfile = $derived(THEME_PROFILES[theme.mode]);
const wordmarkSrc = $derived(
	theme.mode === "dark" ? "/brand/logo-wordmark-dark.svg" : "/brand/logo-wordmark-light.svg",
);
const isDocsRoute = $derived(currentPath === "/docs" || currentPath.startsWith("/docs/"));
const adjacentDocs = $derived(
	isDocsRoute ? findAdjacentDocs(currentPath) : { prev: null, next: null },
);
const hasItemNav = $derived(adjacentDocs.prev !== null || adjacentDocs.next !== null);
const statusContext = $derived(
	isDocsRoute ? `lumiere · ${currentPath}` : "lumiere · terminal diff & agent review",
);

onMount(() => {
	theme.syncFromDocument();
});

let lastPath: string | undefined;

$effect(() => {
	if (lastPath !== undefined && lastPath !== currentPath && shell.modal !== "none") {
		shell.closeModal();
	}
	lastPath = currentPath;
});

function handleWindowKeydown(event: KeyboardEvent): void {
	const action = classifyShortcut(event, {
		modalOpen: shell.modal !== "none",
		hasSidebar: isDocsRoute,
		hasItemNav,
		targetEditable: isEditableElement(event.target),
		targetInteractive: isInteractiveElement(event.target),
	});
	if (!action) {
		return;
	}

	event.preventDefault();
	switch (action) {
		case "toggle-theme":
			theme.toggle();
			break;
		case "open-search":
			shell.openSearch();
			break;
		case "open-help":
			shell.openHelp();
			break;
		case "close-modal":
			shell.closeModal();
			break;
		case "toggle-sidebar":
			shell.toggleSidebar();
			break;
		case "prev-item":
			if (adjacentDocs.prev) {
				onNavigate(adjacentDocs.prev.href);
			}
			break;
		case "next-item":
			if (adjacentDocs.next) {
				onNavigate(adjacentDocs.next.href);
			}
			break;
	}
}
</script>

<svelte:window onkeydown={handleWindowKeydown} />

<div class="app-shell">
	<header class="topbar">
		<div class="topbar-inner">
			<div class="topbar-left">
				<a class="brand" href="/" aria-label="Lumiere home">
					<img src={wordmarkSrc} alt="lumiere" height="22" />
				</a>
				<nav class="nav" aria-label="Primary">
					<a class="nav-link" class:is-active={isDocsRoute} href="/docs/">Docs</a>
					<a
						class="nav-link"
						href="https://github.com/aduverger/lumiere"
						rel="noreferrer"
						target="_blank"
					>
						GitHub
					</a>
				</nav>
			</div>

			<div class="topbar-right">
				<button
					type="button"
					class="chrome-btn"
					aria-label="Open search"
					onclick={() => shell.openSearch()}
				>
					<span class="chrome-label">Search</span>
					<Kbd>/</Kbd>
				</button>
				<button
					type="button"
					class="chrome-btn"
					aria-label={`Theme: ${currentProfile.label}`}
					onclick={() => theme.toggle()}
				>
					<span class="dot" aria-hidden="true"></span>
					<span class="chrome-label">{currentProfile.label}</span>
					<Kbd>t</Kbd>
				</button>
			</div>
		</div>
	</header>

	<div class="app-main">
		{@render children()}
	</div>

	<StatusBar
		contextLabel={statusContext}
		hasSidebar={isDocsRoute}
		{hasItemNav}
		themeLabel={currentProfile.label.toLowerCase()}
		onToggleSidebar={() => shell.toggleSidebar()}
		onOpenSearch={() => shell.openSearch()}
		onToggleTheme={() => theme.toggle()}
		onOpenHelp={() => shell.openHelp()}
	/>

	<CommandModal
		mode={shell.modal}
		{searchEntries}
		onClose={() => shell.closeModal()}
		{onNavigate}
	/>
</div>

<style>
	.app-shell {
		min-height: 100dvh;
		display: flex;
		flex-direction: column;
		padding-bottom: var(--statusbar-height);
	}

	.topbar {
		position: sticky;
		top: 0;
		z-index: 20;
		height: var(--header-height);
		border-bottom: 1px solid var(--border-subtle);
		background: var(--bg);
	}

	.topbar-inner {
		max-width: var(--max-content-width);
		height: 100%;
		margin: 0 auto;
		padding: 0 1.5rem;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}

	.topbar-left,
	.topbar-right {
		display: inline-flex;
		align-items: center;
		gap: 1.25rem;
	}

	.topbar-right {
		gap: 0.55rem;
	}

	.brand {
		display: inline-flex;
		align-items: center;
	}

	.nav {
		display: inline-flex;
		align-items: center;
		gap: 1rem;
	}

	.nav-link {
		color: var(--text-secondary);
		font-family: var(--font-mono);
		font-size: 0.82rem;
		text-decoration: none;
	}

	.nav-link:hover,
	.nav-link.is-active {
		color: var(--text-primary);
		text-decoration: none;
	}

	.nav-link.is-active {
		color: var(--accent);
	}

	.chrome-btn {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		padding: 0.3rem 0.6rem;
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-sm);
		background: var(--surface-code);
		color: var(--text-secondary);
		font-family: var(--font-mono);
		font-size: 0.78rem;
		cursor: pointer;
	}

	.chrome-btn:hover {
		border-color: var(--border-focused);
		color: var(--text-primary);
	}

	.dot {
		width: 7px;
		height: 7px;
		background: var(--accent-brand);
	}

	.app-main {
		flex: 1;
		display: flex;
		flex-direction: column;
	}

	@media (max-width: 640px) {
		.topbar-inner {
			padding: 0 1rem;
		}

		.chrome-label {
			display: none;
		}
	}
</style>
