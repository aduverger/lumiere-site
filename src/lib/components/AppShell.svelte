<script lang="ts">
import type { Snippet } from "svelte";
import { findAdjacentDocs, type SearchEntry } from "#lib/docs/nav.ts";
import {
	classifyShortcut,
	isEditableElement,
	isInteractiveElement,
} from "#lib/keyboard/shortcuts.ts";
import { shell } from "#lib/shell/shell.svelte.ts";
import CommandModal from "./CommandModal.svelte";
import StatusBar from "./StatusBar.svelte";

interface Props {
	currentPath: string;
	searchEntries?: readonly SearchEntry[];
	onNavigate: (href: string) => void;
	children: Snippet;
}

const { currentPath, searchEntries, onNavigate, children }: Props = $props();

const isDocsRoute = $derived(currentPath === "/docs" || currentPath.startsWith("/docs/"));
const adjacentDocs = $derived(
	isDocsRoute ? findAdjacentDocs(currentPath) : { prev: null, next: null },
);
const prevDocHref = $derived(adjacentDocs.prev?.href ?? null);
const nextDocHref = $derived(adjacentDocs.next?.href ?? null);
const hasPageNav = $derived(prevDocHref !== null || nextDocHref !== null);
const docSectionNav = $derived(isDocsRoute ? shell.docSectionNav : null);

let lastPath: string | undefined;

$effect(() => {
	if (lastPath !== undefined && lastPath !== currentPath) {
		if (shell.searchOpen) {
			shell.closeSearch();
		}
		if (shell.mobileSidebarOpen) {
			shell.closeMobileSidebar();
		}
	}
	lastPath = currentPath;
});

function handleWindowKeydown(event: KeyboardEvent): void {
	if (event.key === "Escape" && !shell.searchOpen && isDocsRoute && shell.mobileSidebarOpen) {
		event.preventDefault();
		shell.closeMobileSidebar();
		return;
	}

	if (!shell.searchOpen && !isDocsRoute && shell.activeTui?.handleKeydown(event)) {
		event.preventDefault();
		return;
	}

	if (
		!shell.searchOpen &&
		!isDocsRoute &&
		!shell.activeTui &&
		shell.scrollToDemo &&
		event.key === "ArrowDown" &&
		!event.metaKey &&
		!event.ctrlKey &&
		!event.altKey &&
		!isEditableElement(event.target)
	) {
		event.preventDefault();
		shell.scrollToDemo();
		return;
	}

	const action = classifyShortcut(event, {
		modalOpen: shell.searchOpen,
		hasSidebar: isDocsRoute,
		hasSectionNav: docSectionNav !== null,
		hasPageNav,
		targetEditable: isEditableElement(event.target),
		targetInteractive: isInteractiveElement(event.target),
	});
	if (!action) {
		return;
	}

	event.preventDefault();
	switch (action) {
		case "open-search":
			shell.openSearch();
			break;
		case "close-modal":
			shell.closeSearch();
			break;
		case "toggle-sidebar":
			shell.toggleSidebar();
			break;
		case "prev-section":
			docSectionNav?.step(-1);
			break;
		case "next-section":
			docSectionNav?.step(1);
			break;
		case "prev-page":
			if (prevDocHref) {
				onNavigate(prevDocHref);
			}
			break;
		case "next-page":
			if (nextDocHref) {
				onNavigate(nextDocHref);
			}
			break;
	}
}
</script>

<svelte:window onkeydown={handleWindowKeydown} />

<div class="app-shell">
	<div class="app-main">
		{@render children()}
	</div>

	<StatusBar
		{currentPath}
		{isDocsRoute}
		activeTui={!isDocsRoute ? shell.activeTui : null}
		{docSectionNav}
		onScrollToDemo={!isDocsRoute ? (shell.scrollToDemo ?? undefined) : undefined}
		onToggleSidebar={() => shell.toggleSidebar()}
		onOpenSearch={() => shell.openSearch()}
		onPrevPage={prevDocHref ? () => onNavigate(prevDocHref) : undefined}
		onNextPage={nextDocHref ? () => onNavigate(nextDocHref) : undefined}
	/>

	<CommandModal
		open={shell.searchOpen}
		{searchEntries}
		onClose={() => shell.closeSearch()}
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

	.app-main {
		flex: 1;
		display: flex;
		flex-direction: column;
	}
</style>
