<script lang="ts">
import type { TwinThread } from "#lib/tui/fixtures.ts";
import { extractCommentPreview } from "#lib/tui/state.svelte.ts";

interface Props {
	threads: readonly TwinThread[];
	hiddenResolvedCount: number;
	showResolved: boolean;
	selectedIndex: number;
	onSelect: (index: number) => void;
	onOpen: (threadId: string) => void;
	onJump: (threadId: string) => void;
	onToggleResolve: (threadId: string) => void;
	onToggleShowResolved: () => void;
	onDelete: (threadId: string) => void;
	onClose: () => void;
}

const {
	threads,
	hiddenResolvedCount,
	showResolved,
	selectedIndex,
	onSelect,
	onOpen,
	onJump,
	onToggleResolve,
	onToggleShowResolved,
	onDelete,
	onClose,
}: Props = $props();

const title = $derived(
	hiddenResolvedCount > 0
		? `Threads (${threads.length}) · ${hiddenResolvedCount} resolved hidden`
		: `Threads (${threads.length})`,
);

function formatPreview(thread: TwinThread): string {
	const last = thread.comments[thread.comments.length - 1];
	const prefix = thread.resolved ? "[resolved] " : "";
	const body = extractCommentPreview(last);
	return `${prefix}${last?.author ?? "you"}: ${body}`;
}

function lastTimestamp(thread: TwinThread): string {
	return thread.comments[thread.comments.length - 1]?.timestamp ?? "";
}
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class="modal-scrim"
	onmousedown={(event) => {
		if (event.target === event.currentTarget) {
			onClose();
		}
	}}
>
	<div class="modal-frame" role="dialog" aria-modal="false" aria-label={title}>
		<div class="modal-title">{title}</div>

		<div class="list-body" role="listbox" aria-label="Review threads">
			{#if threads.length === 0}
				<div class="empty">
					No open threads.{#if hiddenResolvedCount > 0} Press <strong>r</strong> to show resolved.{/if}
				</div>
			{:else}
				{#each threads as thread, index (thread.id)}
					{@const isSelected = index === selectedIndex}
					<button
						type="button"
						class="thread-item"
						class:is-selected={isSelected}
						role="option"
						aria-selected={isSelected}
						tabindex="-1"
						onmouseenter={() => onSelect(index)}
						onclick={() => onOpen(thread.id)}
					>
						<span class="sel-bar" aria-hidden="true">{isSelected ? "▌" : " "}</span>
						<span class="loc">{thread.anchorLabel}</span>
						<span class="preview">{formatPreview(thread)}</span>
						<span class="time">{lastTimestamp(thread)}</span>
					</button>
				{/each}
			{/if}
		</div>

		<div class="modal-footer">
			<button
				type="button"
				class="foot-action"
				tabindex="-1"
				disabled={threads.length === 0}
				onclick={() => {
					const selected = threads[selectedIndex];
					if (selected) {
						onOpen(selected.id);
					}
				}}
			>
				enter open
			</button>
			<span class="foot-sep" aria-hidden="true">│</span>
			<button
				type="button"
				class="foot-action"
				tabindex="-1"
				disabled={threads.length === 0}
				onclick={() => {
					const selected = threads[selectedIndex];
					if (selected) {
						onJump(selected.id);
					}
				}}
			>
				g jump
			</button>
			<span class="foot-sep" aria-hidden="true">│</span>
			<button
				type="button"
				class="foot-action"
				tabindex="-1"
				disabled={threads.length === 0}
				onclick={() => {
					const selected = threads[selectedIndex];
					if (selected) {
						onToggleResolve(selected.id);
					}
				}}
			>
				x resolve
			</button>
			<span class="foot-sep" aria-hidden="true">│</span>
			<button type="button" class="foot-action" tabindex="-1" onclick={onToggleShowResolved}>
				r {showResolved ? "hide resolved" : "resolved"}
			</button>
			<span class="foot-sep" aria-hidden="true">│</span>
			<button
				type="button"
				class="foot-action"
				tabindex="-1"
				disabled={threads.length === 0}
				onclick={() => {
					const selected = threads[selectedIndex];
					if (selected) {
						onDelete(selected.id);
					}
				}}
			>
				d del
			</button>
			<span class="foot-sep" aria-hidden="true">│</span>
			<button type="button" class="foot-action" tabindex="-1" onclick={onClose}>esc close</button>
		</div>
	</div>
</div>

<style>
	.modal-scrim {
		position: absolute;
		inset: 0;
		z-index: 10;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 1.5rem;
		background: rgba(12, 15, 19, 0.78);
	}

	.modal-frame {
		position: relative;
		width: min(88%, 820px);
		max-height: 76%;
		min-height: 210px;
		display: flex;
		flex-direction: column;
		border: 1px solid var(--border-focused);
		border-radius: var(--radius-md);
		background: var(--bg);
		font-family: var(--font-mono);
		box-shadow: 0 18px 48px rgba(0, 0, 0, 0.5);
	}

	.modal-title {
		position: absolute;
		top: -0.62rem;
		left: 0.85rem;
		padding: 0 0.45rem;
		background: var(--bg);
		font-size: 0.73rem;
		color: var(--text-secondary);
		white-space: nowrap;
	}

	.list-body {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		padding: 0.9rem 0.5rem 0.5rem;
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
	}

	.empty {
		padding: 1rem 0.85rem;
		color: var(--text-muted);
		font-size: 0.75rem;
	}

	.empty strong {
		color: var(--text-secondary);
	}

	.thread-item {
		appearance: none;
		border: 0;
		background: transparent;
		display: grid;
		grid-template-columns: 0.9rem minmax(170px, 34%) minmax(0, 1fr) auto;
		align-items: baseline;
		gap: 0.55rem;
		width: 100%;
		padding: 0.34rem 0.55rem 0.34rem 0.25rem;
		color: var(--text-secondary);
		font-family: var(--font-mono);
		font-size: 0.74rem;
		text-align: left;
		cursor: pointer;
	}

	.thread-item.is-selected {
		background: var(--selection-bg);
	}

	.sel-bar {
		color: var(--accent);
	}

	.loc {
		color: var(--text-secondary);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.thread-item.is-selected .loc {
		color: var(--text-primary);
		font-weight: 600;
	}

	.preview {
		color: var(--text-muted);
		font-style: italic;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.thread-item.is-selected .preview {
		color: var(--text-secondary);
	}

	.time {
		color: var(--text-muted);
		font-variant-numeric: tabular-nums;
	}

	.modal-footer {
		flex-shrink: 0;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		padding: 0.3rem 0.85rem 0.55rem;
		font-size: 0.71rem;
		color: var(--text-muted);
	}

	.foot-sep {
		color: var(--border);
	}

	.foot-action {
		appearance: none;
		border: 0;
		padding: 0.1rem 0.2rem;
		background: transparent;
		color: var(--text-muted);
		font-family: var(--font-mono);
		font-size: 0.71rem;
		cursor: pointer;
	}

	.foot-action:not(:disabled):hover {
		color: var(--accent);
	}

	.foot-action:disabled {
		opacity: 0.4;
		cursor: default;
	}

	@media (max-width: 720px) {
		.thread-item {
			grid-template-columns: 0.8rem minmax(0, 1fr) auto;
		}

		.preview {
			display: none;
		}
	}
</style>
