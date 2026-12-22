<script lang="ts">
import { isEditableElement } from "#lib/keyboard/shortcuts.ts";
import { type ActiveTuiBridge, shell } from "#lib/shell/shell.svelte.ts";
import { TwinController } from "#lib/tui/state.svelte.ts";
import TwinDiffPane from "./TwinDiffPane.svelte";
import TwinFooter from "./TwinFooter.svelte";
import TwinSidebar from "./TwinSidebar.svelte";
import TwinThreadModal from "./TwinThreadModal.svelte";
import TwinThreadsListModal from "./TwinThreadsListModal.svelte";

interface Props {
	twin?: TwinController;
}

const { twin = new TwinController() }: Props = $props();

let shellEl = $state<HTMLElement | undefined>(undefined);
let diffPaneRef = $state<ReturnType<typeof TwinDiffPane> | undefined>(undefined);
let threadModalRef = $state<ReturnType<typeof TwinThreadModal> | undefined>(undefined);
let isOnScreen = $state(false);
let scrollRevision = $state(0);
let sidebarWidth = $state(212);

function resizeSidebar(nextWidth: number): void {
	const maxWidth = shellEl ? Math.max(180, Math.floor(shellEl.clientWidth * 0.45)) : 360;
	sidebarWidth = Math.max(150, Math.min(maxWidth, Math.round(nextWidth)));
}

const focusScrollTargetId = $derived.by<string | null>(() => {
	if (twin.composer?.location === "inline") {
		return twin.composer.afterRowId;
	}
	if (twin.focusedHunk) {
		return twin.focusedHunk.firstRowId;
	}
	if (twin.highlightedThreadId) {
		return twin.threads.find((t) => t.id === twin.highlightedThreadId)?.afterRowId ?? null;
	}
	return null;
});

const focusScrollEndId = $derived.by<string | null>(() => {
	if (twin.composer?.location === "inline") {
		return twin.composer.afterRowId;
	}
	if (twin.focusedHunk) {
		return twin.focusedHunk.afterRowId;
	}
	if (twin.highlightedThreadId) {
		return twin.threads.find((t) => t.id === twin.highlightedThreadId)?.afterRowId ?? null;
	}
	return null;
});
function bumpScroll(): void {
	scrollRevision += 1;
}

function handleThreadViewKey(key: string): boolean {
	switch (key) {
		case "Escape":
		case "q":
			twin.closeThreadModal();
			return true;
		case "ArrowDown":
		case "j":
			threadModalRef?.scrollBody(48);
			return true;
		case "ArrowUp":
		case "k":
			threadModalRef?.scrollBody(-48);
			return true;
		case "PageDown":
			threadModalRef?.scrollBody(240);
			return true;
		case "PageUp":
			threadModalRef?.scrollBody(-240);
			return true;
		case "[":
			twin.stepModalThread(-1);
			return true;
		case "]":
			twin.stepModalThread(1);
			return true;
		case "i":
		case "Enter":
			twin.openModalReplyComposer();
			return true;
		case "x":
			twin.toggleResolveThread();
			return true;
		case "g":
			twin.jumpToThread();
			bumpScroll();
			return true;
		case "/":
			return true;
		default:
			return false;
	}
}

function handleThreadsListKey(event: KeyboardEvent): boolean {
	switch (event.key) {
		case "Escape":
		case "q":
			twin.closeThreadsModal();
			return true;
		case "ArrowDown":
		case "j":
			twin.moveThreadsModalSelection(1);
			return true;
		case "ArrowUp":
		case "k":
			twin.moveThreadsModalSelection(-1);
			return true;
		case "Tab":
			twin.cycleThreadsTab(event.shiftKey ? -1 : 1);
			return true;
		case "ArrowRight":
		case "l":
			twin.cycleThreadsTab(1);
			return true;
		case "ArrowLeft":
		case "h":
			twin.cycleThreadsTab(-1);
			return true;
		case "1":
			twin.setThreadsTab("open");
			return true;
		case "2":
			twin.setThreadsTab("unread");
			return true;
		case "3":
			twin.setThreadsTab("resolved");
			return true;
		case "Enter":
			twin.openSelectedThreadFromList();
			return true;
		case "g":
			twin.jumpToThread();
			bumpScroll();
			return true;
		case "x":
			twin.toggleResolveThread();
			return true;
		case "m":
			twin.toggleThreadUnread();
			return true;
		case "d":
			twin.deleteThread();
			return true;
		case "/":
			return true;
		default:
			return false;
	}
}

function blurFocusedButton(): void {
	if (document.activeElement instanceof HTMLButtonElement) {
		document.activeElement.blur();
	}
}

function handleArrowKey(direction: 1 | -1): boolean {
	if (twin.activePane === "files") {
		twin.moveSidebarCursor(direction);
	} else {
		diffPaneRef?.scrollByLines(direction * 3);
	}
	return true;
}

function handleMainKey(event: KeyboardEvent): boolean {
	const isExternalLink =
		event.target instanceof HTMLAnchorElement && !shellEl?.contains(event.target);

	switch (event.key) {
		case "Tab":
			if (!event.shiftKey) {
				twin.toggleSidebar();
				return true;
			}
			return false;
		case "1":
			twin.focusPane("files");
			return true;
		case "2":
			twin.focusPane("diff");
			return true;
		case "z":
			twin.toggleViewMode();
			return true;
		case "0":
			twin.toggleFullscreenOld();
			return true;
		case "-":
			twin.toggleFullscreenNew();
			return true;
		case "=":
			twin.toggleLayout();
			return true;
		case "[":
			twin.stepFocus(-1);
			bumpScroll();
			return true;
		case "]":
			twin.stepFocus(1);
			bumpScroll();
			return true;
		case "{":
			twin.stepFile(-1);
			bumpScroll();
			return true;
		case "}":
			twin.stepFile(1);
			bumpScroll();
			return true;
		case "i":
			twin.openInlineComposer();
			bumpScroll();
			return true;
		case "I":
			twin.openThreadsModal();
			return true;
		case "x":
			twin.toggleResolveThread();
			return true;
		case "ArrowDown":
		case "j":
			return handleArrowKey(1);
		case "ArrowUp":
		case "k":
			return handleArrowKey(-1);
		case "PageDown":
			if (twin.activePane === "diff") {
				diffPaneRef?.scrollPage(1);
				return true;
			}
			return false;
		case "PageUp":
			if (twin.activePane === "diff") {
				diffPaneRef?.scrollPage(-1);
				return true;
			}
			return false;
		case "Enter":
			if (isExternalLink) {
				return false;
			}
			if (twin.activePane === "files") {
				twin.activateSidebarSelection();
				bumpScroll();
				return true;
			}
			if (twin.highlightedThreadId) {
				twin.openThreadModal();
				return true;
			}
			return false;
		case " ":
			if (isExternalLink) {
				return false;
			}
			if (twin.activePane === "files") {
				twin.toggleSidebarSelectionViewed();
				return true;
			}
			twin.markCurrentFileViewedAndAdvance();
			bumpScroll();
			return true;
		default:
			return false;
	}
}

function handleKeydown(event: KeyboardEvent): boolean {
	if (event.metaKey || event.ctrlKey || event.altKey || isEditableElement(event.target)) {
		return false;
	}
	let handled: boolean;
	if (twin.modalThread) {
		handled = handleThreadViewKey(event.key);
	} else if (twin.threadsModalOpen) {
		handled = handleThreadsListKey(event);
	} else {
		handled = handleMainKey(event);
	}
	if (handled) {
		blurFocusedButton();
	}
	return handled;
}

function runBridgeAction(action: () => void): void {
	blurFocusedButton();
	action();
}

const bridge: ActiveTuiBridge = {
	get viewMode() {
		return twin.viewMode;
	},
	get activePane() {
		return twin.activePane;
	},
	get diffFullscreen() {
		return twin.diffFullscreen;
	},
	get diffLayout() {
		return twin.diffLayout;
	},
	handleKeydown,
	toggleSidebar: () => runBridgeAction(() => twin.toggleSidebar()),
	toggleViewMode: () => runBridgeAction(() => twin.toggleViewMode()),
	toggleFullscreenOld: () => runBridgeAction(() => twin.toggleFullscreenOld()),
	toggleFullscreenNew: () => runBridgeAction(() => twin.toggleFullscreenNew()),
	toggleLayout: () => runBridgeAction(() => twin.toggleLayout()),
	focusPane: (pane) => runBridgeAction(() => twin.focusPane(pane)),
	stepFocus: (delta) =>
		runBridgeAction(() => {
			twin.stepFocus(delta);
			bumpScroll();
		}),
	openComment: () =>
		runBridgeAction(() => {
			if (twin.modalThread) {
				twin.openModalReplyComposer();
			} else {
				twin.openInlineComposer();
				bumpScroll();
			}
		}),
	openThreads: () => runBridgeAction(() => twin.openThreadsModal()),
};

$effect(() => {
	const el = shellEl;
	if (!el) {
		return;
	}

	const checkVisible = (): void => {
		const rect = el.getBoundingClientRect();
		const usableBottom = Math.max(0, window.innerHeight - 36);
		const visibleTop = Math.max(0, rect.top);
		const visibleBottom = Math.min(usableBottom, rect.bottom);
		const visibleHeight = Math.max(0, visibleBottom - visibleTop);
		const referenceHeight = Math.min(rect.height, usableBottom);
		const nextVisible = referenceHeight > 0 && visibleHeight / referenceHeight >= 0.58;
		isOnScreen = nextVisible;
		if (!nextVisible) {
			if (twin.modalThread) {
				twin.closeThreadModal();
			}
			if (twin.threadsModalOpen) {
				twin.closeThreadsModal();
			}
			if (twin.composer) {
				twin.cancelComposer();
			}
			twin.resetViewModeToHunks();
		}
	};

	checkVisible();
	window.addEventListener("scroll", checkVisible, { passive: true });
	window.addEventListener("resize", checkVisible, { passive: true });

	const observer =
		typeof IntersectionObserver !== "undefined"
			? new IntersectionObserver(checkVisible, { threshold: [0, 0.25, 0.5, 0.75, 1] })
			: null;
	observer?.observe(el);

	return () => {
		window.removeEventListener("scroll", checkVisible);
		window.removeEventListener("resize", checkVisible);
		observer?.disconnect();
	};
});

$effect(() => {
	if (isOnScreen) {
		shell.setActiveTui(bridge);
	} else {
		shell.clearActiveTui(bridge);
	}
	return () => {
		shell.clearActiveTui(bridge);
	};
});
</script>

<section
	bind:this={shellEl}
	class="twin-shell"
	aria-label="Interactive Lumiere terminal preview"
>
	<div class="terminal" role="region" aria-label="Lumiere TUI canvas">
		<div class="workspace">
			{#if twin.showSidebar}
				<TwinSidebar
					entries={twin.sidebarEntries}
					fileCount={twin.files.length}
					currentFileIndex={twin.currentFileIndex}
					selectedIndex={twin.clampedSidebarSelectedIndex}
					focused={twin.activePane === "files"}
					width={sidebarWidth}
					totalAdded={twin.totalAdded}
					totalRemoved={twin.totalRemoved}
					onFocusPane={() => twin.focusPane("files")}
					onSelectFile={(index) => {
						twin.selectFile(index);
						twin.focusPane("diff");
						bumpScroll();
					}}
					onToggleDir={(dir) => twin.toggleDirectory(dir)}
					onToggleViewed={(path) => twin.toggleViewed(path)}
					onResizeWidth={resizeSidebar}
				/>
			{/if}

			{#if twin.currentFile}
				<TwinDiffPane
					bind:this={diffPaneRef}
					file={twin.currentFile}
					rows={twin.visibleRows}
					rowHunkIndexById={twin.rowHunkIndexById}
					annotatedRowIds={twin.annotatedRowIds}
					threads={twin.currentFileThreads}
					focused={twin.activePane === "diff"}
					sidebarVisible={twin.showSidebar}
					diffFullscreen={twin.diffFullscreen}
					diffLayout={twin.diffLayout}
					focusedHunkIndex={twin.focusedHunkIndex}
					highlightedThreadId={twin.highlightedThreadId}
					{focusScrollTargetId}
					{focusScrollEndId}
					{scrollRevision}
					composer={twin.composer}
					onFocusPane={() => twin.focusPane("diff")}
					onToggleViewMode={() => twin.toggleViewMode()}
					onOpenThreadModal={(threadId) => twin.openThreadModal(threadId)}
					onSubmitComment={(body) => twin.submitComment(body)}
					onCancelComposer={() => twin.cancelComposer()}
				/>
			{/if}
		</div>

		{#if twin.currentFile}
			<TwinFooter
				filename={twin.currentFile.path}
				viewed={twin.isFileViewed(twin.currentFile.path)}
				added={twin.currentFile.added}
				removed={twin.currentFile.removed}
				unreadCount={twin.unreadCount}
				focusLabel={twin.footerFocusLabel}
				statusNotice={twin.statusNotice}
				onOpenThreads={(tab) => twin.openThreadsModal(tab)}
			/>
		{/if}

		{#if twin.modalThread}
			<TwinThreadModal
				bind:this={threadModalRef}
				thread={twin.modalThread}
				replying={twin.composer?.location === "modal"}
				canSwitchThreads={twin.threads.length > 1}
				onClose={() => twin.closeThreadModal()}
				onStartReply={() => twin.openModalReplyComposer()}
				onSubmitReply={(body) => twin.submitComment(body)}
				onCancelReply={() => twin.cancelComposer()}
				onToggleResolve={() => twin.toggleResolveThread()}
				onJump={() => {
					twin.jumpToThread();
					bumpScroll();
				}}
			/>
		{:else if twin.threadsModalOpen}
			<TwinThreadsListModal
				threads={twin.listedThreads}
				activeTab={twin.threadsTab}
				openCount={twin.openThreads.length}
				unreadCount={twin.unreadThreads.length}
				resolvedCount={twin.resolvedThreads.length}
				isUnread={(threadId) => twin.isThreadUnread(threadId)}
				selectedIndex={twin.clampedThreadsModalSelectedIndex}
				onSelectTab={(tab) => twin.setThreadsTab(tab)}
				onSelect={(index) => {
					twin.threadsModalSelectedIndex = index;
				}}
				onOpen={(threadId) => twin.openThreadModal(threadId, true)}
				onJump={(threadId) => {
					twin.jumpToThread(threadId);
					bumpScroll();
				}}
				onToggleResolve={(threadId) => twin.toggleResolveThread(threadId)}
				onToggleUnread={(threadId) => twin.toggleThreadUnread(threadId)}
				onDelete={(threadId) => twin.deleteThread(threadId)}
				onClose={() => twin.closeThreadsModal()}
			/>
		{/if}
	</div>
</section>

<style>
	.twin-shell {
		width: 100%;
		height: calc(100svh - var(--statusbar-height) - 2.5rem);
		min-height: 460px;
		display: flex;
		flex-direction: column;
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-md);
		background: var(--bg);
		overflow: hidden;
		box-shadow: 0 22px 60px rgba(0, 0, 0, 0.34);
	}

	.twin-shell :global(button:focus-visible) {
		outline: none;
	}

	.terminal {
		position: relative;
		flex: 1;
		min-height: 0;
		display: flex;
		flex-direction: column;
		padding: 0.95rem 0.65rem 0.35rem;
		background: var(--bg);
	}

	.workspace {
		flex: 1;
		min-height: 0;
		display: flex;
		align-items: stretch;
	}

	@media (max-width: 820px) {
		.twin-shell {
			height: calc(100svh - var(--statusbar-height) - 1.5rem);
			min-height: 420px;
		}

		.terminal {
			padding: 0.85rem 0.45rem 0.3rem;
		}

		.workspace {
			flex-direction: column;
		}
	}
</style>
