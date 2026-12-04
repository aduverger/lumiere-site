<script lang="ts">
import type { DiffRow, TwinFile, TwinThread } from "#lib/tui/fixtures.ts";
import TwinCodeSpans from "./TwinCodeSpans.svelte";
import TwinThreadOverlay from "./TwinThreadOverlay.svelte";

interface Props {
	file: TwinFile;
	rows: readonly DiffRow[];
	threads: readonly TwinThread[];
	focusedHunkIndex: number | null;
	focusedThreadId: string | null;
	onToggleViewMode: () => void;
	onOpenThreadModal: (threadId: string) => void;
}

const {
	file,
	rows,
	threads,
	focusedHunkIndex,
	focusedThreadId,
	onToggleViewMode,
	onOpenThreadModal,
}: Props = $props();

function threadsAfterRow(rowId: string): readonly TwinThread[] {
	return threads.filter((thread) => thread.afterRowId === rowId);
}
</script>

<div class="diff-pane" class:is-single={file.isNewFile}>
	{#if file.isNewFile}
		<div class="pane-title-left">[2] New File</div>
		<div class="rows">
			{#each rows as row (row.id)}
				{#if row.kind === "code" && row.new}
					{@const hunkFocused =
						row.hunkIndex !== undefined && row.hunkIndex === focusedHunkIndex}
					<div class="single-row is-added" class:is-focused-hunk={hunkFocused}>
						<span class="gutter is-added">{row.new.number}</span>
						<span class="code"><TwinCodeSpans spans={row.new.spans} /></span>
					</div>
				{/if}
			{/each}
		</div>
	{:else}
		<div class="pane-title-left">
			<span class="title-desktop">[2] Old</span>
			<span class="title-mobile">[2] Diff</span>
		</div>
		<div class="pane-title-right">New</div>
		<div class="rows">
			{#each rows as row (row.id)}
				{#if row.kind === "fold"}
					<button
						type="button"
						class="fold-row"
						onclick={onToggleViewMode}
						aria-label={`Unfold ${row.hiddenCount} unchanged lines`}
					>
						<span class="fold-left">·· {row.hiddenCount} unchanged lines</span>
						<span class="fold-right"></span>
					</button>
				{:else}
					{@const hunkFocused =
						row.hunkIndex !== undefined && row.hunkIndex === focusedHunkIndex}
					{@const rowThreads = threadsAfterRow(row.id)}
					<div class="sbs-row">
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
									<TwinCodeSpans
										spans={row.old.spans}
										wordHighlight={row.change === "modified" ? "deleted" : null}
									/>
								</span>
							{:else}
								<span class="hatch" aria-hidden="true"></span>
							{/if}
						</div>

						<div
							class="cell new-cell"
							class:is-added={row.change === "added" || row.change === "modified"}
							class:is-empty={!row.new}
							class:is-focused-hunk={hunkFocused}
						>
							{#if row.new}
								<span
									class="gutter"
									class:is-added={row.change === "added" || row.change === "modified"}
								>
									{row.new.number}
								</span>
								<span class="code">
									<TwinCodeSpans
										spans={row.new.spans}
										wordHighlight={row.change === "modified" ? "added" : null}
									/>
								</span>
							{:else}
								<span class="hatch" aria-hidden="true"></span>
							{/if}
						</div>
					</div>

					{#if rowThreads.length > 0}
						<div class="thread-row">
							<div class="thread-spacer" aria-hidden="true"></div>
							<div class="thread-slot">
								{#each rowThreads as thread (thread.id)}
									<TwinThreadOverlay
										{thread}
										focused={focusedThreadId === thread.id}
										onOpenModal={onOpenThreadModal}
									/>
								{/each}
							</div>
						</div>
					{/if}
				{/if}
			{/each}
		</div>
	{/if}
</div>

<style>
	.diff-pane {
		position: relative;
		flex: 1;
		min-width: 0;
		border: 1px solid var(--border-focused);
		padding: 0.65rem 0 0.35rem;
		background: var(--bg);
		font-family: var(--font-mono);
		font-size: 0.74rem;
		line-height: 1.52;
	}

	.pane-title-left,
	.pane-title-right {
		position: absolute;
		top: -0.58rem;
		padding: 0 0.35rem;
		background: var(--bg);
		font-size: 0.72rem;
		user-select: none;
	}

	.pane-title-left {
		left: 0.6rem;
		color: var(--accent);
	}

	.pane-title-right {
		left: calc(50% + 0.55rem);
		color: var(--text-primary);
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
		overflow: hidden;
	}

	.old-cell {
		border-right: 1px solid var(--border-subtle);
	}

	.new-cell {
		position: relative;
	}

	.new-cell.is-focused-hunk::before,
	.single-row.is-focused-hunk::before {
		content: "";
		position: absolute;
		left: 0;
		top: 0;
		bottom: 0;
		width: 2px;
		background: var(--accent);
	}

	.cell.is-deleted {
		background: var(--diff-deleted-bg);
	}

	.cell.is-added,
	.single-row.is-added {
		background: var(--diff-added-bg);
	}

	.single-row {
		position: relative;
		display: flex;
		align-items: stretch;
		min-width: 0;
	}

	.gutter {
		width: 3.1rem;
		flex-shrink: 0;
		padding: 0 0.5rem 0 0.35rem;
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
		font-size: 0.71rem;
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

	.thread-spacer {
		border-right: 1px solid var(--border-subtle);
	}

	.thread-slot {
		min-width: 0;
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

		.fold-left {
			border-right: 0;
			padding-left: 0.85rem;
		}
	}
</style>
