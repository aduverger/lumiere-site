<script lang="ts">
import type { TwinThread } from "#lib/tui/fixtures.ts";
import { extractCommentPreview } from "#lib/tui/state.svelte.ts";
import TwinCommentBlocks from "./TwinCommentBlocks.svelte";

interface Props {
	thread: TwinThread;
	focused: boolean;
	onOpenModal: (threadId: string) => void;
}

const { thread, focused, onOpenModal }: Props = $props();

const latestComments = $derived(thread.comments.slice(-2));
const hiddenCount = $derived(Math.max(0, thread.comments.length - latestComments.length));
const firstLineSummary = $derived(extractCommentPreview(thread.comments[0]));
</script>

{#if thread.resolved}
	<button
		type="button"
		class="resolved-bar"
		class:is-focused={focused}
		tabindex="-1"
		onclick={() => onOpenModal(thread.id)}
	>
		<span class="resolved-check" aria-hidden="true">✓</span>
		<span>resolved · {thread.comments[0]?.author ?? "you"}: {firstLineSummary}</span>
	</button>
{:else}
	<button
		type="button"
		class="overlay-box"
		class:is-focused={focused}
		tabindex="-1"
		aria-label={`Open review thread ${thread.anchorLabel}`}
		onclick={() => onOpenModal(thread.id)}
	>
		<div class="overlay-body">
			{#if hiddenCount > 0}
				<div class="truncation">
					⋯ {hiddenCount} earlier {hiddenCount === 1 ? "comment" : "comments"} (enter to view)
				</div>
			{/if}

			{#each latestComments as comment (comment.id)}
				<div class="comment">
					<div class="comment-meta">
						<span class="author" class:is-agent={comment.role === "agent"}>
							{comment.author}
						</span>
						<span class="time">· {comment.timestamp}</span>
					</div>
					<TwinCommentBlocks blocks={comment.blocks} compact />
				</div>
			{/each}
		</div>
	</button>
{/if}

<style>
	.resolved-bar {
		appearance: none;
		display: flex;
		align-items: center;
		gap: 0.45rem;
		width: calc(100% - 1rem);
		margin: 0.2rem 0.5rem;
		padding: 0.22rem 0.55rem;
		border: 0;
		background: transparent;
		color: var(--text-muted);
		font-family: var(--font-mono);
		font-size: 0.73rem;
		text-align: left;
		cursor: pointer;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	.resolved-bar.is-focused,
	.resolved-bar:hover {
		background: var(--selection-bg);
		color: var(--text-secondary);
	}

	.resolved-check {
		color: var(--added);
		flex-shrink: 0;
	}

	.overlay-box {
		appearance: none;
		display: block;
		width: calc(100% - 1.2rem);
		margin: 0.2rem 0.55rem 0.2rem 0.65rem;
		padding: 0.5rem 0.7rem;
		border: 1px solid var(--border);
		border-radius: 0;
		background: var(--bg);
		color: var(--text-primary);
		font-family: var(--font-mono);
		text-align: left;
		cursor: pointer;
	}

	.overlay-box.is-focused {
		border-color: var(--accent);
	}

	.overlay-box:hover:not(.is-focused) {
		border-color: var(--border-focused);
	}

	.overlay-body {
		display: flex;
		flex-direction: column;
		gap: 0.42rem;
	}

	.truncation {
		color: var(--text-muted);
		font-style: italic;
		font-size: 0.7rem;
	}

	.comment {
		display: flex;
		flex-direction: column;
		gap: 0.16rem;
	}

	.comment-meta {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		font-size: 0.72rem;
	}

	.author {
		font-weight: 600;
		color: var(--accent);
	}

	.author.is-agent {
		color: var(--added);
	}

	.time {
		color: var(--text-muted);
	}
</style>
