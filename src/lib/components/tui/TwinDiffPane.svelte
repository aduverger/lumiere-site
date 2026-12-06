<script lang="ts">
import type { DiffRow, TwinFile, TwinThread } from "#lib/tui/fixtures.ts";
import type { TwinComposer } from "#lib/tui/state.svelte.ts";
import TwinCodeSpans from "./TwinCodeSpans.svelte";
import TwinInlineComposer from "./TwinInlineComposer.svelte";
import TwinThreadOverlay from "./TwinThreadOverlay.svelte";

interface Props {
	file: TwinFile;
	rows: readonly DiffRow[];
	rowHunkIndexById: ReadonlyMap<string, number>;
	annotatedRowIds: ReadonlySet<string>;
	threads: readonly TwinThread[];
	focused: boolean;
	sidebarVisible: boolean;
	focusedHunkIndex: number | null;
	highlightedThreadId: string | null;
	focusScrollTargetId: string | null;
	focusScrollEndId: string | null;
	scrollRevision: number;
	composer: TwinComposer | null;
	onFocusPane: () => void;
	onToggleViewMode: () => void;
	onOpenThreadModal: (threadId: string) => void;
	onSubmitComment: (body: string) => void;
	onCancelComposer: () => void;
}

const {
	file,
	rows,
	rowHunkIndexById,
	annotatedRowIds,
	threads,
	focused,
	sidebarVisible,
	focusedHunkIndex,
	highlightedThreadId,
	focusScrollTargetId,
	focusScrollEndId,
	scrollRevision,
	composer,
	onFocusPane,
	onToggleViewMode,
	onOpenThreadModal,
	onSubmitComment,
	onCancelComposer,
}: Props = $props();

let scrollEl = $state<HTMLDivElement | undefined>(undefined);

const LINE_STEP_PX = 24;

export function scrollByLines(deltaLines: number): boolean {
	if (!scrollEl) {
		return false;
	}
	const maxScroll = Math.max(0, scrollEl.scrollHeight - scrollEl.clientHeight);
	if (maxScroll <= 1) {
		return false;
	}
	if (deltaLines > 0 && scrollEl.scrollTop >= maxScroll - 1) {
		return false;
	}
	if (deltaLines < 0 && scrollEl.scrollTop <= 1) {
		return false;
	}
	const next = Math.max(0, Math.min(maxScroll, scrollEl.scrollTop + deltaLines * LINE_STEP_PX));
	scrollEl.scrollTop = next;
	return true;
}

export function scrollPage(direction: 1 | -1): boolean {
	if (!scrollEl) {
		return false;
	}
	const step = Math.max(120, Math.floor(scrollEl.clientHeight * 0.75));
	const maxScroll = Math.max(0, scrollEl.scrollHeight - scrollEl.clientHeight);
	if (maxScroll <= 1) {
		return false;
	}
	if (direction > 0 && scrollEl.scrollTop >= maxScroll - 1) {
		return false;
	}
	if (direction < 0 && scrollEl.scrollTop <= 1) {
		return false;
	}
	scrollEl.scrollTop = Math.max(0, Math.min(maxScroll, scrollEl.scrollTop + direction * step));
	return true;
}

function scrollTargetIntoContainer(startRowId: string, endRowId: string | null): void {
	if (!scrollEl) {
		return;
	}
	const target = scrollEl.querySelector<HTMLElement>(`[data-row-id="${startRowId}"]`);
	if (!target) {
		return;
	}
	const containerRect = scrollEl.getBoundingClientRect();
	const targetRect = target.getBoundingClientRect();
	const offsetTop = targetRect.top - containerRect.top + scrollEl.scrollTop;

	let blockBottom = offsetTop + targetRect.height;
	if (endRowId) {
		const endRow = scrollEl.querySelector<HTMLElement>(`[data-row-id="${endRowId}"]`);
		if (endRow) {
			const endRect = endRow.getBoundingClientRect();
			blockBottom = Math.max(blockBottom, endRect.bottom - containerRect.top + scrollEl.scrollTop);
		}
		const attachedThread = scrollEl.querySelector<HTMLElement>(`[data-thread-after="${endRowId}"]`);
		if (attachedThread) {
			const threadRect = attachedThread.getBoundingClientRect();
			blockBottom = Math.max(
				blockBottom,
				threadRect.bottom - containerRect.top + scrollEl.scrollTop,
			);
		}
	}

	const viewTop = scrollEl.scrollTop;
	const viewBottom = viewTop + scrollEl.clientHeight;
	const margin = 36;
	const maxScroll = Math.max(0, scrollEl.scrollHeight - scrollEl.clientHeight);

	if (offsetTop < viewTop + margin) {
		scrollEl.scrollTop = Math.max(0, offsetTop - Math.floor(scrollEl.clientHeight * 0.25));
	} else if (blockBottom > viewBottom - margin) {
		const blockHeight = blockBottom - offsetTop;
		const desired =
			blockHeight + margin * 2 <= scrollEl.clientHeight
				? blockBottom - scrollEl.clientHeight + margin
				: offsetTop - margin;
		scrollEl.scrollTop = Math.max(0, Math.min(maxScroll, desired));
	}
}

$effect(() => {
	void scrollRevision;
	const startId = focusScrollTargetId;
	const endId = focusScrollEndId;
	if (!startId) {
		return;
	}
	queueMicrotask(() => {
		scrollTargetIntoContainer(startId, endId);
	});
});

function threadsAfterRow(rowId: string): readonly TwinThread[] {
	return threads.filter((thread) => thread.afterRowId === rowId);
}

function isComposerAfterRow(rowId: string): boolean {
	return (
		composer !== null &&
		composer.location === "inline" &&
		composer.filename === file.path &&
		composer.afterRowId === rowId
	);
}

function isHunkFocusedRow(rowId: string): boolean {
	const hunkIdx = rowHunkIndexById.get(rowId);
	return hunkIdx !== undefined && hunkIdx === focusedHunkIndex;
}
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class="diff-pane"
	class:is-single={file.isNewFile}
	class:is-focused={focused}
	class:has-sidebar={sidebarVisible}
	onmousedown={onFocusPane}
>
	{#if file.isNewFile}
		<div class="pane-title-left" class:is-focused={focused}>[2] New File</div>
		<div bind:this={scrollEl} class="rows-scroll">
			<div class="rows">
				{#each rows as row (row.id)}
					{#if row.kind === "code" && row.new}
						{@const hunkFocused = isHunkFocusedRow(row.id)}
						{@const annotated = annotatedRowIds.has(row.id)}
						{@const rowThreads = threadsAfterRow(row.id)}
						{@const showComposer = isComposerAfterRow(row.id)}
						<div
							class="single-row is-added"
							class:is-focused-rail={hunkFocused}
							class:is-annotated-rail={!hunkFocused && annotated}
							data-row-id={row.id}
						>
							<span class="gutter is-added">{row.new.number}</span>
							<span class="code">
								{#if row.new.spans.length > 0}
									<TwinCodeSpans spans={row.new.spans} />
								{:else}
									&nbsp;
								{/if}
							</span>
						</div>

						{#if rowThreads.length > 0 || showComposer}
							{@const hasFocusedThread =
								showComposer ||
								rowThreads.some((thread) => thread.id === highlightedThreadId)}
							{@const hasOpenThread =
								showComposer || rowThreads.some((thread) => !thread.resolved)}
							<div
								class="single-thread-slot"
								class:is-focused-rail={hasFocusedThread}
								class:is-annotated-rail={!hasFocusedThread && hasOpenThread}
								data-thread-after={row.id}
							>
								{#each rowThreads as thread (thread.id)}
									<TwinThreadOverlay
										{thread}
										focused={highlightedThreadId === thread.id}
										onOpenModal={onOpenThreadModal}
									/>
								{/each}
								{#if showComposer}
									<div class="inline-composer-wrap">
										<TwinInlineComposer onSubmit={onSubmitComment} onCancel={onCancelComposer} />
									</div>
								{/if}
							</div>
						{/if}
					{/if}
				{/each}
			</div>
		</div>
	{:else}
		<div class="pane-title-left" class:is-focused={focused}>
			<span class="title-desktop">[2] Old</span>
			<span class="title-mobile">[2] Diff</span>
		</div>
		<div class="pane-title-right" class:is-focused={focused}>New</div>
		<div bind:this={scrollEl} class="rows-scroll">
			<div class="rows">
				{#each rows as row (row.id)}
					{#if row.kind === "fold"}
						<button
							type="button"
							class="fold-row"
							tabindex="-1"
							onclick={onToggleViewMode}
							aria-label={`Unfold ${row.hiddenCount} unchanged lines`}
						>
							<span class="fold-left">·· {row.hiddenCount} unchanged lines</span>
							<span class="fold-right"></span>
						</button>
					{:else}
						{@const hunkFocused = isHunkFocusedRow(row.id)}
						{@const annotated = annotatedRowIds.has(row.id)}
						{@const rowThreads = threadsAfterRow(row.id)}
						{@const showComposer = isComposerAfterRow(row.id)}
						<div class="sbs-row" data-row-id={row.id}>
							<div
								class="cell old-cell"
								class:is-deleted={row.change === "deleted" || row.change === "modified"}
								class:is-empty={!row.old}
							>
								{#if row.old}
									<span
										class="gutter"
										class:is-deleted={row.change === "deleted" || row.change === "modified"}
									>
										{row.old.number}
									</span>
									<span class="code">
										{#if row.old.spans.length > 0}
											<TwinCodeSpans
												spans={row.old.spans}
												wordHighlight={row.change === "modified" ? "deleted" : null}
											/>
										{:else}
											&nbsp;
										{/if}
									</span>
								{:else}
									<span class="hatch" aria-hidden="true"></span>
								{/if}
							</div>

							<div
								class="cell new-cell"
								class:is-added={row.change === "added" || row.change === "modified"}
								class:is-empty={!row.new}
								class:is-focused-rail={hunkFocused}
								class:is-annotated-rail={!hunkFocused && annotated}
							>
								{#if row.new}
									<span
										class="gutter"
										class:is-added={row.change === "added" || row.change === "modified"}
									>
										{row.new.number}
									</span>
									<span class="code">
										{#if row.new.spans.length > 0}
											<TwinCodeSpans
												spans={row.new.spans}
												wordHighlight={row.change === "modified" ? "added" : null}
											/>
										{:else}
											&nbsp;
										{/if}
									</span>
								{:else}
									<span class="hatch" aria-hidden="true"></span>
								{/if}
							</div>
						</div>

						{#if rowThreads.length > 0 || showComposer}
							{@const hasFocusedThread =
								showComposer ||
								rowThreads.some((thread) => thread.id === highlightedThreadId)}
							{@const hasOpenThread =
								showComposer || rowThreads.some((thread) => !thread.resolved)}
							<div class="thread-row" data-thread-after={row.id}>
								<div class="thread-spacer" aria-hidden="true"></div>
								<div
									class="thread-slot"
									class:is-focused-rail={hasFocusedThread}
									class:is-annotated-rail={!hasFocusedThread && hasOpenThread}
								>
									{#each rowThreads as thread (thread.id)}
										<TwinThreadOverlay
											{thread}
											focused={highlightedThreadId === thread.id}
											onOpenModal={onOpenThreadModal}
										/>
									{/each}
									{#if showComposer}
										<div class="inline-composer-wrap">
											<TwinInlineComposer
												onSubmit={onSubmitComment}
												onCancel={onCancelComposer}
											/>
										</div>
									{/if}
								</div>
							</div>
						{/if}
					{/if}
				{/each}
			</div>
		</div>
	{/if}
</div>

<style>
	.diff-pane {
		position: relative;
		flex: 1;
		min-width: 0;
		min-height: 0;
		display: flex;
		flex-direction: column;
		border: 1px solid var(--border);
		padding: 0.65rem 0 0.2rem;
		background: var(--bg);
		font-family: var(--font-mono);
		font-size: 0.75rem;
		line-height: 1.52;
	}

	.diff-pane.has-sidebar {
		border-left-color: var(--border-focused);
	}

	.diff-pane.is-focused {
		border-color: var(--border-focused);
	}

	.pane-title-left,
	.pane-title-right {
		position: absolute;
		top: -0.6rem;
		padding: 0 0.35rem;
		background: var(--bg);
		font-size: 0.72rem;
		color: var(--text-muted);
		user-select: none;
		z-index: 2;
	}

	.pane-title-left {
		left: 0.6rem;
	}

	.pane-title-right {
		left: calc(50% + 0.55rem);
	}

	.pane-title-left.is-focused,
	.pane-title-right.is-focused {
		color: var(--accent);
	}

	.rows-scroll {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		overflow-x: hidden;
		scrollbar-width: thin;
		scrollbar-color: var(--border) transparent;
	}

	.rows-scroll::-webkit-scrollbar {
		width: 6px;
	}

	.rows-scroll::-webkit-scrollbar-track {
		background: transparent;
		border-left: 1px solid var(--border-subtle);
	}

	.rows-scroll::-webkit-scrollbar-thumb {
		background: var(--border);
	}

	.rows-scroll::-webkit-scrollbar-thumb:hover {
		background: var(--text-muted);
	}

	.rows {
		display: flex;
		flex-direction: column;
		min-height: 100%;
	}

	.sbs-row,
	.thread-row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
	}

	.cell {
		display: flex;
		align-items: stretch;
		min-width: 0;
	}

	.old-cell {
		overflow: hidden;
	}

	.old-cell,
	.thread-spacer {
		border-right: 1px solid var(--border-subtle);
	}

	.new-cell,
	.thread-slot,
	.single-row,
	.single-thread-slot {
		position: relative;
	}

	.new-cell.is-focused-rail::before,
	.thread-slot.is-focused-rail::before {
		content: "";
		position: absolute;
		left: -1px;
		top: 0;
		bottom: 0;
		width: 2px;
		background: var(--accent);
		z-index: 1;
	}

	.new-cell.is-annotated-rail::before,
	.thread-slot.is-annotated-rail::before {
		content: "";
		position: absolute;
		left: -1px;
		top: 0;
		bottom: 0;
		width: 2px;
		background: var(--accent-muted);
		z-index: 1;
	}

	.single-row.is-focused-rail::before,
	.single-thread-slot.is-focused-rail::before {
		content: "";
		position: absolute;
		left: 0;
		top: 0;
		bottom: 0;
		width: 2px;
		background: var(--accent);
		z-index: 1;
	}

	.single-row.is-annotated-rail::before,
	.single-thread-slot.is-annotated-rail::before {
		content: "";
		position: absolute;
		left: 0;
		top: 0;
		bottom: 0;
		width: 2px;
		background: var(--accent-muted);
		z-index: 1;
	}

	.cell.is-deleted {
		background: var(--diff-deleted-bg);
	}

	.cell.is-added {
		background: var(--diff-added-bg);
	}

	.single-row {
		display: flex;
		align-items: stretch;
		min-width: 0;
	}

	.gutter {
		width: 3.1rem;
		flex-shrink: 0;
		padding: 0 0.5rem 0 0.4rem;
		text-align: right;
		color: var(--line-number);
		user-select: none;
		font-variant-numeric: tabular-nums;
	}

	.gutter.is-deleted {
		background: var(--diff-deleted-gutter-bg);
		color: var(--diff-deleted-gutter-fg);
	}

	.gutter.is-added {
		background: var(--diff-added-gutter-bg);
		color: var(--diff-added-gutter-fg);
	}

	.code {
		flex: 1;
		min-width: 0;
		padding: 0 0.55rem;
		white-space: pre;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.hatch {
		display: block;
		width: 100%;
		min-height: 1.52em;
		background-image: repeating-linear-gradient(
			-55deg,
			transparent,
			transparent 4px,
			var(--diff-empty-placeholder-fg) 4px,
			var(--diff-empty-placeholder-fg) 5px
		);
	}

	.fold-row {
		appearance: none;
		border: 0;
		padding: 0;
		width: 100%;
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		background: var(--diff-context-bg);
		color: var(--text-muted);
		font-family: var(--font-mono);
		font-size: 0.72rem;
		text-align: left;
		cursor: pointer;
	}

	.fold-row:hover {
		color: var(--accent);
	}

	.fold-left {
		padding: 0.1rem 0.55rem 0.1rem 2.9rem;
		border-right: 1px solid var(--border-subtle);
	}

	.fold-right {
		padding: 0.1rem 0.55rem;
	}

	.thread-slot,
	.single-thread-slot {
		min-width: 0;
	}

	.inline-composer-wrap {
		padding: 0.3rem 0.55rem 0.4rem;
	}

	.title-mobile {
		display: none;
	}

	@media (max-width: 820px) {
		.title-desktop,
		.pane-title-right {
			display: none;
		}

		.title-mobile {
			display: inline;
		}

		.sbs-row,
		.thread-row,
		.fold-row {
			grid-template-columns: minmax(0, 1fr);
		}

		.old-cell:not(.is-deleted),
		.new-cell.is-empty,
		.thread-spacer,
		.fold-right {
			display: none;
		}

		.old-cell {
			border-right: 0;
		}

		.new-cell.is-focused-rail::before,
		.new-cell.is-annotated-rail::before,
		.thread-slot.is-focused-rail::before,
		.thread-slot.is-annotated-rail::before {
			left: 0;
		}

		.fold-left {
			border-right: 0;
			padding-left: 0.85rem;
		}
	}
</style>
