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
import StatusBar from "./StatusBar.svelte";

interface Props {
	currentPath: string;
	searchEntries?: readonly SearchEntry[];
	onNavigate: (href: string) => void;
	children: Snippet;
}

const { currentPath, searchEntries, onNavigate, children }: Props = $props();

const currentProfile = $derived(THEME_PROFILES[theme.mode]);
const isDocsRoute = $derived(currentPath === "/docs" || currentPath.startsWith("/docs/"));
const adjacentDocs = $derived(
	isDocsRoute ? findAdjacentDocs(currentPath) : { prev: null, next: null },
);
const hasItemNav = $derived(adjacentDocs.prev !== null || adjacentDocs.next !== null);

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
	<div class="app-main">
		{@render children()}
	</div>

	<StatusBar
		{currentPath}
		{isDocsRoute}
		hasSidebar={isDocsRoute}
		{hasItemNav}
		themeLabel={currentProfile.label}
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

	.app-main {
		flex: 1;
		display: flex;
		flex-direction: column;
	}
</style>
