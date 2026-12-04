<script lang="ts">
import type { TwinThread } from "#lib/tui/fixtures.ts";
import TwinCommentBlocks from "./TwinCommentBlocks.svelte";

interface Props {
	thread: TwinThread;
	focused: boolean;
	onOpenModal: (threadId: string) => void;
}

const { thread, focused, onOpenModal }: Props = $props();

const latestComments = $derived(thread.comments.slice(-2));
const hiddenCount = $derived(Math.max(0, thread.comments.length - latestComments.length));
const firstLineSummary = $derived.by(() => {
	const first = thread.comments[0];
	const firstBlock = first?.blocks[0];
	if (!first || !firstBlock || firstBlock.kind !== "paragraph") {
		return "";
	}
	return firstBlock.segments.map((segment) => segment.value).join("");
});
</script>

{#if thread.resolved}
	<button
		type="button"
		class="resolved-bar"
		class:is-focused={focused}
		onclick={() => onOpenModal(thread.id)}
	>
		<span class="resolved-check" aria-hidden="true">✓</span>
		<span>resolved · {thread.comments[0]?.author ?? "you"}: {firstLineSummary}</span>
	</button>
{:else}
	<div class="overlay-wrap" class:is-focused={focused}>
		<button
			type="button"
			class="overlay-box"
			class:is-focused={focused}
			aria-label={`Open review thread ${thread.anchorLabel}`}
			onclick={() => onOpenModal(thread.id)}
		>
			<div class="overlay-top">
				{#if thread.awaitingAgent}
					<span class="awaiting-badge">
						<span class="pulse" aria-hidden="true"></span>
						awaiting agent
					</span>
				{/if}
			</div>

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
						<TwinCommentBlocks blocks={comment.blocks.slice(0, 1)} compact />
					</div>
				{/each}

				<div class="hint">
					{#if thread.awaitingAgent}
						pi is editing src/cart.ts and tests/cart.test.ts...
					{:else}
						⋯ enter to view full thread ({thread.comments.length} comments)
					{/if}
				</div>
			</div>
		</button>
	</div>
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
		border-left: 2px solid var(--border);
		background: transparent;
		color: var(--text-muted);
		font-family: var(--font-mono);
		font-size: 0.72rem;
		text-align: left;
		cursor: pointer;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	.resolved-bar.is-focused,
	.resolved-bar:hover {
		background: var(--selection-bg);
		border-left-color: var(--accent);
		color: var(--text-secondary);
	}

	.resolved-check {
		color: var(--added);
		flex-shrink: 0;
	}

	.overlay-wrap {
		display: flex;
		margin: 0.35rem 0.55rem 0.45rem 0.25rem;
		padding-left: 0.45rem;
		border-left: 3px solid var(--accent-muted);
	}

	.overlay-wrap.is-focused {
		border-left-color: var(--accent);
	}

	.overlay-box {
		appearance: none;
		position: relative;
		width: 100%;
		padding: 0.55rem 0.7rem 0.45rem;
		border: 1px solid var(--border);
		background: var(--bg);
		color: var(--text-primary);
		font-family: var(--font-mono);
		text-align: left;
		cursor: pointer;
	}

	.overlay-box.is-focused {
		border-color: var(--accent);
	}

	.overlay-box:hover {
		border-color: var(--accent);
	}

	.overlay-top {
		position: absolute;
		top: -0.58rem;
		left: 0.55rem;
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
	}

	.awaiting-badge {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0 0.35rem;
		background: var(--bg);
		color: var(--modified);
		font-size: 0.68rem;
		font-weight: 500;
	}

	.pulse {
		width: 6px;
		height: 6px;
		background: var(--accent-brand);
		animation: pulse-blink 1s ease-in-out infinite;
	}

	@keyframes pulse-blink {
		0%,
		100% {
			opacity: 1;
		}
		50% {
			opacity: 0.25;
		}
	}

	.overlay-body {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.truncation,
	.hint {
		color: var(--text-muted);
		font-style: italic;
		font-size: 0.7rem;
	}

	.comment {
		display: flex;
		flex-direction: column;
		gap: 0.14rem;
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
