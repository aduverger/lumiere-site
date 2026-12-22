<script lang="ts">
import type { CodeSpan, DiffCodeRow, DiffRow, TwinFile, TwinThread } from "#lib/tui/fixtures.ts";
import type { DiffFullscreen, DiffLayout, TwinComposer } from "#lib/tui/state.svelte.ts";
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
	diffFullscreen: DiffFullscreen;
	diffLayout: DiffLayout;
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
	diffFullscreen,
	diffLayout,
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
let rowsEl = $state<HTMLDivElement | undefined>(undefined);
let isScrollable = $state(false);

const LINE_STEP_PX = 24;

$effect(() => {
	const container = scrollEl;
	const content = rowsEl;
	if (!container || !content) {
		isScrollable = false;
		return;
	}
	const measure = () => {
		const next = content.scrollHeight > container.clientHeight + 2;
		isScrollable = next;
		if (!next && container.scrollTop !== 0) {
			container.scrollTop = 0;
		}
	};
	measure();
	if (typeof ResizeObserver === "undefined") {
		return;
	}
	const observer = new ResizeObserver(measure);
	observer.observe(container);
	observer.observe(content);
	return () => {
		observer.disconnect();
	};
});

export function scrollByLines(deltaLines: number): void {
	if (!scrollEl) {
		return;
	}
	const maxScroll = Math.max(0, scrollEl.scrollHeight - scrollEl.clientHeight);
	if (maxScroll <= 1) {
		return;
	}
	scrollEl.scrollTop = Math.max(
		0,
		Math.min(maxScroll, scrollEl.scrollTop + deltaLines * LINE_STEP_PX),
	);
}

export function scrollPage(direction: 1 | -1): void {
	if (!scrollEl) {
		return;
	}
	const step = Math.max(120, Math.floor(scrollEl.clientHeight * 0.75));
	const maxScroll = Math.max(0, scrollEl.scrollHeight - scrollEl.clientHeight);
	if (maxScroll <= 1) {
		return;
	}
	scrollEl.scrollTop = Math.max(0, Math.min(maxScroll, scrollEl.scrollTop + direction * step));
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

const isOldOnly = $derived(!file.isNewFile && diffFullscreen === "old");
const isNewOnly = $derived(!file.isNewFile && diffFullscreen === "new");
const isUnified = $derived(
	!file.isNewFile && diffFullscreen === "none" && diffLayout === "unified",
);

type UnifiedEntry =
	| { readonly kind: "fold"; readonly id: string; readonly hiddenCount: number }
	| {
			readonly kind: "line";
			readonly key: string;
			readonly rowId: string;
			readonly lineKind: "equal" | "deleted" | "added";
			readonly oldNum?: number;
			readonly newNum?: number;
			readonly spans: readonly CodeSpan[];
			readonly wordHighlight: "added" | "deleted" | null;
			readonly showThreadsAfter: boolean;
	  };

function pushUnifiedHunk(out: UnifiedEntry[], run: readonly DiffCodeRow[]): void {
	for (const item of run) {
		if (!item.old) {
			continue;
		}
		out.push({
			kind: "line",
			key: `${item.id}:del`,
			rowId: item.id,
			lineKind: "deleted",
			oldNum: item.old.number,
			spans: item.old.spans,
			wordHighlight: item.change === "modified" ? "deleted" : null,
			showThreadsAfter: !item.new,
		});
	}
	for (const item of run) {
		if (!item.new) {
			continue;
		}
		out.push({
			kind: "line",
			key: `${item.id}:add`,
			rowId: item.id,
			lineKind: "added",
			newNum: item.new.number,
			spans: item.new.spans,
			wordHighlight: item.change === "modified" ? "added" : null,
			showThreadsAfter: true,
		});
	}
}

function projectUnifiedEntries(diffRows: readonly DiffRow[]): readonly UnifiedEntry[] {
	const out: UnifiedEntry[] = [];
	let i = 0;
	while (i < diffRows.length) {
		const row = diffRows[i];
		if (!row) {
			i += 1;
			continue;
		}
		if (row.kind === "fold") {
			out.push({ kind: "fold", id: row.id, hiddenCount: row.hiddenCount });
			i += 1;
			continue;
		}
		if (row.change === "equal") {
			out.push({
				kind: "line",
				key: `${row.id}:eq`,
				rowId: row.id,
				lineKind: "equal",
				oldNum: row.old?.number,
				newNum: row.new?.number,
				spans: row.new?.spans ?? row.old?.spans ?? [],
				wordHighlight: null,
				showThreadsAfter: true,
			});
			i += 1;
			continue;
		}

		const run: DiffCodeRow[] = [];
		while (i < diffRows.length) {
			const next = diffRows[i];
			if (next?.kind !== "code" || next.change === "equal") {
				break;
			}
			run.push(next);
			i += 1;
		}
		pushUnifiedHunk(out, run);
	}
	return out;
}

const unifiedEntries = $derived<readonly UnifiedEntry[]>(
	isUnified ? projectUnifiedEntries(rows) : [],
);

function isHunkFocusedRow(rowId: string): boolean {
	const hunkIdx = rowHunkIndexById.get(rowId);
	return hunkIdx !== undefined && hunkIdx === focusedHunkIndex;
}
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class="diff-pane"
	class:is-single={file.isNewFile}
	class:is-unified={isUnified}
	class:is-old-only={isOldOnly}
	class:is-new-only={isNewOnly}
	class:is-focused={focused}
	class:has-sidebar={sidebarVisible}
	onmousedown={onFocusPane}
>
	{#if file.isNewFile}
		<div class="pane-title-left" class:is-focused={focused}>[2] New File</div>
		<div bind:this={scrollEl} class="rows-scroll" class:is-scrollable={isScrollable}>
			<div bind:this={rowsEl} class="rows">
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
	{:else if isUnified}
		<div class="pane-title-left" class:is-focused={focused}>[2] Diff</div>
		<div bind:this={scrollEl} class="rows-scroll" class:is-scrollable={isScrollable}>
			<div bind:this={rowsEl} class="rows">
				{#each unifiedEntries as entry (entry.kind === "fold" ? entry.id : entry.key)}
					{#if entry.kind === "fold"}
						<button
							type="button"
							class="fold-row is-unified-fold"
							tabindex="-1"
							onclick={onToggleViewMode}
							aria-label={`Unfold ${entry.hiddenCount} unchanged lines`}
						>
							<span class="fold-unified">·· {entry.hiddenCount} unchanged lines</span>
						</button>
					{:else}
						{@const hunkFocused = isHunkFocusedRow(entry.rowId)}
						{@const annotated = annotatedRowIds.has(entry.rowId)}
						{@const rowThreads = entry.showThreadsAfter ? threadsAfterRow(entry.rowId) : []}
						{@const showComposer = entry.showThreadsAfter && isComposerAfterRow(entry.rowId)}
						<div
							class="unified-line"
							class:is-deleted={entry.lineKind === "deleted"}
							class:is-added={entry.lineKind === "added"}
							class:is-focused-rail={hunkFocused}
							class:is-annotated-rail={!hunkFocused && annotated}
							data-row-id={entry.rowId}
						>
							<span
								class="u-gutter"
								class:is-deleted={entry.lineKind === "deleted"}
								class:is-added={entry.lineKind === "added"}
							>
								<span class="u-num">{entry.oldNum ?? ""}</span>
								<span class="u-num">{entry.newNum ?? ""}</span>
								<span class="u-sign">
									{#if entry.lineKind === "deleted"}
										-
									{:else if entry.lineKind === "added"}
										+
									{:else}
										&nbsp;
									{/if}
								</span>
							</span>
							<span class="code">
								{#if entry.spans.length > 0}
									<TwinCodeSpans spans={entry.spans} wordHighlight={entry.wordHighlight} />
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
								data-thread-after={entry.rowId}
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
			{#if isNewOnly}
				<span>[2] New</span>
			{:else if isOldOnly}
				<span>[2] Old</span>
			{:else}
				<span class="title-desktop">[2] Old</span>
				<span class="title-mobile">[2] Diff</span>
			{/if}
		</div>
		{#if !isOldOnly && !isNewOnly}
			<div class="pane-title-right" class:is-focused={focused}>New</div>
		{/if}
		<div bind:this={scrollEl} class="rows-scroll" class:is-scrollable={isScrollable}>
			<div bind:this={rowsEl} class="rows">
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
								class:is-focused-rail={isOldOnly && hunkFocused}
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
		overflow: hidden;
		overscroll-behavior: auto;
		scrollbar-width: thin;
		scrollbar-color: var(--border) transparent;
	}

	.rows-scroll.is-scrollable {
		overflow-y: auto;
		overscroll-behavior: contain;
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
		position: relative;
		overflow: hidden;
	}

	.diff-pane.is-old-only .sbs-row,
	.diff-pane.is-old-only .fold-row,
	.diff-pane.is-new-only .sbs-row,
	.diff-pane.is-new-only .thread-row,
	.diff-pane.is-new-only .fold-row {
		grid-template-columns: minmax(0, 1fr);
	}

	.diff-pane.is-old-only .new-cell,
	.diff-pane.is-old-only .thread-row,
	.diff-pane.is-old-only .fold-right {
		display: none;
	}

	.diff-pane.is-old-only .old-cell,
	.diff-pane.is-old-only .fold-left {
		border-right: 0;
	}

	.diff-pane.is-old-only .old-cell.is-focused-rail::before {
		content: "";
		position: absolute;
		left: 0;
		top: 0;
		bottom: 0;
		width: 2px;
		background: var(--accent);
		z-index: 1;
	}

	.diff-pane.is-new-only .old-cell,
	.diff-pane.is-new-only .thread-spacer,
	.diff-pane.is-new-only .fold-right {
		display: none;
	}

	.diff-pane.is-new-only .fold-left {
		border-right: 0;
	}

	.diff-pane.is-new-only .new-cell.is-focused-rail::before,
	.diff-pane.is-new-only .new-cell.is-annotated-rail::before,
	.diff-pane.is-new-only .thread-slot.is-focused-rail::before,
	.diff-pane.is-new-only .thread-slot.is-annotated-rail::before {
		left: 0;
	}

	.old-cell,
	.thread-spacer {
		border-right: 1px solid var(--border-subtle);
	}

	.new-cell,
	.thread-slot,
	.single-row,
	.single-thread-slot,
	.unified-line {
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
	.single-thread-slot.is-focused-rail::before,
	.unified-line.is-focused-rail::before {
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
	.single-thread-slot.is-annotated-rail::before,
	.unified-line.is-annotated-rail::before {
		content: "";
		position: absolute;
		left: 0;
		top: 0;
		bottom: 0;
		width: 2px;
		background: var(--accent-muted);
		z-index: 1;
	}

	.cell.is-deleted,
	.unified-line.is-deleted {
		background: var(--diff-deleted-bg);
	}

	.cell.is-added,
	.unified-line.is-added {
		background: var(--diff-added-bg);
	}

	.single-row,
	.unified-line {
		display: flex;
		align-items: stretch;
		min-width: 0;
	}

	.u-gutter {
		display: inline-grid;
		grid-template-columns: 2.35rem 2.35rem 1.05rem;
		gap: 0.25rem;
		flex-shrink: 0;
		padding: 0 0.3rem 0 0.45rem;
		color: var(--line-number);
		user-select: none;
		font-variant-numeric: tabular-nums;
	}

	.u-gutter.is-deleted {
		background: var(--diff-deleted-gutter-bg);
		color: var(--diff-deleted-gutter-fg);
	}

	.u-gutter.is-added {
		background: var(--diff-added-gutter-bg);
		color: var(--diff-added-gutter-fg);
	}

	.u-num {
		text-align: right;
	}

	.u-sign {
		text-align: center;
	}

	.fold-row.is-unified-fold {
		grid-template-columns: minmax(0, 1fr);
	}

	.fold-unified {
		padding: 0.1rem 0.55rem 0.1rem 6.35rem;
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
		.diff-pane.has-sidebar:not(.is-focused) {
			border-left-color: var(--border);
			border-top-color: var(--border-focused);
		}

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
