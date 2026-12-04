<script lang="ts">
import type { TwinThread } from "#lib/tui/fixtures.ts";
import type { AgentLoopPhase } from "#lib/tui/state.svelte.ts";
import TwinCodeSpans from "./TwinCodeSpans.svelte";
import TwinCommentBlocks from "./TwinCommentBlocks.svelte";

interface Props {
	thread: TwinThread;
	isPatched: boolean;
	agentPhase: AgentLoopPhase;
	onClose: () => void;
	onToggleResolve: () => void;
	onTriggerAgentPatch: () => void;
}

const { thread, isPatched, agentPhase, onClose, onToggleResolve, onTriggerAgentPatch }: Props =
	$props();

let frameEl = $state<HTMLDivElement | undefined>(undefined);

$effect(() => {
	void agentPhase;
	frameEl?.focus({ preventScroll: true });
});

const previewLines = $derived(isPatched ? thread.patchedAnchorPreview : thread.anchorPreview);
const commentCountLabel = $derived(
	`${thread.comments.length} ${thread.comments.length === 1 ? "comment" : "comments"}`,
);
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
	<div
		bind:this={frameEl}
		class="modal-frame"
		role="dialog"
		aria-modal="false"
		tabindex="-1"
		aria-label={`Thread view ${thread.anchorLabel}`}
	>
		<div class="modal-title">
			<span class="title-main">{thread.anchorLabel} · {commentCountLabel}</span>
			{#if thread.resolved}
				<span class="title-sep">·</span>
				<span class="badge-resolved">resolved</span>
			{/if}
			{#if thread.awaitingAgent}
				<span class="title-sep">·</span>
				<span class="badge-awaiting">awaiting agent</span>
			{/if}
		</div>

		<div class="modal-body">
			<div class="anchor-preview">
				{#each previewLines as line, index (index)}
					<div class="preview-line"><TwinCodeSpans spans={line} /></div>
				{/each}
			</div>

			<div class="comments-list">
				{#each thread.comments as comment, index (comment.id)}
					{#if index > 0}
						<hr class="divider" />
					{/if}
					<div class="comment">
						<div class="comment-head">
							<span class="author" class:is-agent={comment.role === "agent"}>
								{comment.author}
							</span>
							<span class="timestamp">· {comment.timestamp}</span>
						</div>
						<TwinCommentBlocks blocks={comment.blocks} />
					</div>
				{/each}
			</div>
		</div>

		<div class="reply-bar">
			{#if agentPhase === "idle"}
				<button type="button" class="reply-box is-actionable" onclick={onTriggerAgentPatch}>
					<span class="reply-prompt">Reply:</span>
					<span class="reply-text">“Yes — update shipping() and add a regression test.”</span>
					<span class="reply-cta">Send to pi ↵</span>
				</button>
			{:else if agentPhase === "awaiting"}
				<div class="reply-box is-busy" role="status">
					<span class="busy-dot" aria-hidden="true"></span>
					<span>Waiting for pi to reply and update the diff...</span>
				</div>
			{:else}
				<div class="reply-box is-done">
					<span>Patch applied live to src/cart.ts and tests/cart.test.ts</span>
				</div>
			{/if}
		</div>

		<div class="modal-footer">
			<button type="button" class="foot-action" onclick={onToggleResolve}>
				<strong>x</strong>
				{thread.resolved ? "reopen" : "resolve"}
			</button>
			<span class="foot-sep" aria-hidden="true">│</span>
			<button type="button" class="foot-action" onclick={onClose}>
				<strong>esc</strong> close
			</button>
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
		padding: 1.15rem;
		background: rgba(10, 12, 16, 0.72);
	}

	.modal-frame {
		position: relative;
		width: min(680px, 100%);
		max-height: 100%;
		display: flex;
		flex-direction: column;
		border: 1px solid var(--border-focused);
		border-radius: var(--radius-md);
		background: var(--bg);
		font-family: var(--font-mono);
		box-shadow: 0 18px 44px rgba(0, 0, 0, 0.45);
	}

	.modal-title {
		position: absolute;
		top: -0.62rem;
		left: 0.85rem;
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0 0.4rem;
		background: var(--bg);
		font-size: 0.72rem;
		font-weight: 600;
		color: var(--text-secondary);
		max-width: calc(100% - 1.7rem);
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	.title-sep {
		color: var(--text-muted);
	}

	.badge-resolved {
		color: var(--added);
	}

	.badge-awaiting {
		color: var(--modified);
	}

	.modal-body {
		flex: 1;
		overflow-y: auto;
		padding: 1.05rem 1.1rem 0.75rem;
		display: flex;
		flex-direction: column;
		gap: 0.7rem;
	}

	.anchor-preview {
		border-left: 2px solid var(--border);
		background: var(--surface-code);
		padding: 0.45rem 0.65rem;
		font-size: 0.75rem;
		line-height: 1.5;
		overflow-x: auto;
	}

	.preview-line {
		white-space: pre;
	}

	.comments-list {
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
	}

	.divider {
		border: 0;
		border-top: 1px solid var(--border-subtle);
		margin: 0;
	}

	.comment {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.comment-head {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.74rem;
	}

	.author {
		font-weight: 600;
		color: var(--accent);
	}

	.author.is-agent {
		color: var(--added);
	}

	.timestamp {
		color: var(--text-muted);
	}

	.reply-bar {
		padding: 0 1.1rem 0.5rem;
	}

	.reply-box {
		width: 100%;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.6rem;
		padding: 0.45rem 0.65rem;
		border: 1px solid var(--border);
		background: var(--bg);
		color: var(--text-muted);
		font-family: var(--font-mono);
		font-size: 0.73rem;
		text-align: left;
	}

	.reply-box.is-actionable {
		border-color: var(--border-focused);
		background: var(--selection-bg);
		color: var(--text-primary);
		cursor: pointer;
	}

	.reply-box.is-actionable:hover {
		border-color: var(--accent-brand);
	}

	.reply-prompt {
		color: var(--accent);
		font-weight: 600;
		flex-shrink: 0;
	}

	.reply-text {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	.reply-cta {
		color: var(--accent);
		font-weight: 600;
		flex-shrink: 0;
	}

	.reply-box.is-busy {
		justify-content: flex-start;
		color: var(--modified);
		border-color: var(--border-focused);
	}

	.busy-dot {
		width: 6px;
		height: 6px;
		background: var(--accent-brand);
		flex-shrink: 0;
	}

	.reply-box.is-done {
		justify-content: flex-start;
		color: var(--added);
		border-color: var(--border-subtle);
	}

	.modal-footer {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.65rem;
		padding: 0.3rem 0.85rem 0.55rem;
		font-size: 0.7rem;
		color: var(--text-muted);
	}

	.foot-sep {
		color: var(--border);
	}

	.foot-action {
		appearance: none;
		border: 0;
		padding: 0.1rem 0.25rem;
		background: transparent;
		color: var(--text-muted);
		font-family: var(--font-mono);
		font-size: 0.7rem;
		cursor: pointer;
	}

	.foot-action strong {
		color: var(--text-secondary);
		font-weight: 500;
		margin-right: 0.25rem;
	}

	.foot-action:hover,
	.foot-action:hover strong {
		color: var(--accent);
	}
</style>
