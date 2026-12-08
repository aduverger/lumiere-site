<script lang="ts">
import type { TwinThread } from "#lib/tui/fixtures.ts";
import TwinCodeSpans from "./TwinCodeSpans.svelte";
import TwinCommentBlocks from "./TwinCommentBlocks.svelte";
import TwinInlineComposer from "./TwinInlineComposer.svelte";

interface Props {
	thread: TwinThread;
	replying: boolean;
	canSwitchThreads?: boolean;
	onClose: () => void;
	onStartReply: () => void;
	onSubmitReply: (body: string) => void;
	onCancelReply: () => void;
	onToggleResolve: () => void;
	onJump: () => void;
}

const {
	thread,
	replying,
	canSwitchThreads = false,
	onClose,
	onStartReply,
	onSubmitReply,
	onCancelReply,
	onToggleResolve,
	onJump,
}: Props = $props();

let bodyEl = $state<HTMLDivElement | undefined>(undefined);

const commentCountLabel = $derived(
	`${thread.comments.length} ${thread.comments.length === 1 ? "comment" : "comments"}`,
);

export function scrollBody(deltaPx: number): void {
	if (!bodyEl) {
		return;
	}
	bodyEl.scrollTop += deltaPx;
}

$effect(() => {
	void thread.id;
	void thread.comments.length;
	queueMicrotask(() => {
		if (bodyEl) {
			bodyEl.scrollTop = bodyEl.scrollHeight;
		}
	});
});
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
		class="modal-frame"
		role="dialog"
		aria-modal="false"
		aria-label={`Thread view ${thread.anchorLabel}`}
	>
		<div class="modal-title">
			<span class="title-main">{thread.anchorLabel} · {commentCountLabel}</span>
			{#if thread.resolved}
				<span class="title-sep">·</span>
				<span class="badge-resolved">resolved</span>
			{/if}
		</div>

		<div bind:this={bodyEl} class="modal-body">
			{#if thread.anchorPreview.length > 0}
				<div class="anchor-preview">
					{#each thread.anchorPreview as line, index (index)}
						<div class="preview-line"><TwinCodeSpans spans={line} /></div>
					{/each}
				</div>
				<hr class="divider" />
			{/if}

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
			{#if replying}
				<TwinInlineComposer
					placeholder="Reply to thread..."
					onSubmit={onSubmitReply}
					onCancel={onCancelReply}
				/>
			{:else}
				<button type="button" class="reply-placeholder" tabindex="-1" onclick={onStartReply}>
					Reply... (i / enter)
				</button>
			{/if}
		</div>

		{#if !replying}
			<div class="modal-footer">
				<span class="foot-hint">↑/↓ scroll</span>
				{#if canSwitchThreads}
					<span class="foot-sep" aria-hidden="true">│</span>
					<span class="foot-hint">[/] threads</span>
				{/if}
				<span class="foot-sep" aria-hidden="true">│</span>
				<button type="button" class="foot-action" tabindex="-1" onclick={onStartReply}>
					i/enter reply
				</button>
				<span class="foot-sep" aria-hidden="true">│</span>
				<button type="button" class="foot-action" tabindex="-1" onclick={onToggleResolve}>
					x {thread.resolved ? "reopen" : "resolve"}
				</button>
				<span class="foot-sep" aria-hidden="true">│</span>
				<button type="button" class="foot-action" tabindex="-1" onclick={onJump}>g jump</button>
				<span class="foot-sep" aria-hidden="true">│</span>
				<button type="button" class="foot-action" tabindex="-1" onclick={onClose}>esc close</button>
			</div>
		{/if}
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
		width: min(85%, 780px);
		height: 85%;
		max-height: 100%;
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
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0 0.45rem;
		background: var(--bg);
		font-size: 0.73rem;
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

	.modal-body {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		overscroll-behavior: contain;
		padding: 1.15rem 1.25rem 0.75rem;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		scrollbar-width: thin;
		scrollbar-color: var(--border) transparent;
	}

	.anchor-preview {
		flex-shrink: 0;
		border-left: 2px solid var(--border);
		background: var(--surface-code);
		padding: 0.5rem 0.7rem;
		font-size: 0.75rem;
		line-height: 1.5;
		overflow-x: auto;
	}

	.preview-line {
		white-space: pre;
	}

	.comments-list {
		flex-shrink: 0;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.divider {
		flex-shrink: 0;
		border: 0;
		border-top: 1px solid var(--border-subtle);
		margin: 0;
	}

	.comment {
		display: flex;
		flex-direction: column;
		gap: 0.28rem;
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
		flex-shrink: 0;
		padding: 0.35rem 1.25rem 0.45rem;
	}

	.reply-placeholder {
		appearance: none;
		width: 100%;
		padding: 0.5rem 0.7rem;
		border: 1px solid var(--border);
		background: var(--bg);
		color: var(--text-muted);
		font-family: var(--font-mono);
		font-size: 0.74rem;
		font-style: italic;
		text-align: left;
		cursor: text;
	}

	.reply-placeholder:hover {
		border-color: var(--border-focused);
		color: var(--text-secondary);
	}

	.modal-footer {
		flex-shrink: 0;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.55rem;
		padding: 0.2rem 0.85rem 0.55rem;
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

	.foot-action:hover {
		color: var(--accent);
	}

	@media (max-width: 820px) {
		.modal-scrim {
			padding: 0.75rem;
		}

		.modal-frame {
			width: 100%;
			height: 92%;
		}
	}
</style>
