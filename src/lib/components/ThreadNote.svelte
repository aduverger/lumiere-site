<script lang="ts">
import type { Snippet } from "svelte";

type ThreadAuthor = "you" | "agent" | "lumiere";
type ThreadStatus = "note" | "tip" | "queued" | "awaiting agent" | "resolved";

interface Props {
	author?: ThreadAuthor;
	status?: ThreadStatus;
	anchor?: string;
	children: Snippet;
	reply?: Snippet;
	replyAuthor?: ThreadAuthor;
}

const {
	author = "lumiere",
	status = "note",
	anchor,
	children,
	reply,
	replyAuthor = "agent",
}: Props = $props();
</script>

<aside class="thread" aria-label={`${author} ${status}`}>
	<div class="thread-header">
		<div class="thread-meta">
			<span class="dot" aria-hidden="true"></span>
			<span class="author">{author}</span>
			<span class="sep" aria-hidden="true">·</span>
			<span class="status" class:status-resolved={status === "resolved"}>{status}</span>
		</div>
		{#if anchor}
			<code class="anchor">{anchor}</code>
		{/if}
	</div>

	<div class="thread-body">
		{@render children()}
	</div>

	{#if reply}
		<div class="thread-reply">
			<div class="reply-header">
				<span class="author author-reply">{replyAuthor}</span>
			</div>
			<div class="reply-body">
				{@render reply()}
			</div>
		</div>
	{/if}
</aside>

<style>
	.thread {
		border: 1px solid var(--border-focused);
		border-left: 3px solid var(--accent-brand);
		border-radius: var(--radius-md);
		background: var(--bg);
		overflow: hidden;
	}

	.thread-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.45rem 0.9rem;
		border-bottom: 1px solid var(--border-subtle);
		background: var(--selection-bg);
		font-family: var(--font-mono);
		font-size: 0.74rem;
	}

	.thread-meta {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
	}

	.dot {
		width: 6px;
		height: 6px;
		background: var(--accent-brand);
		flex-shrink: 0;
	}

	.author {
		color: var(--text-primary);
		font-weight: 600;
	}

	.author-reply {
		color: var(--accent);
	}

	.sep {
		color: var(--line-number);
	}

	.status {
		color: var(--accent);
	}

	.status-resolved {
		color: var(--added);
	}

	.anchor {
		color: var(--text-muted);
		font-size: 0.72rem;
	}

	.thread-body {
		padding: 0.85rem 0.95rem;
		color: var(--text-secondary);
		font-size: 0.92rem;
	}

	.thread-reply {
		border-top: 1px solid var(--border-subtle);
		padding: 0.75rem 0.95rem 0.85rem;
		background: var(--surface-code);
	}

	.reply-header {
		font-family: var(--font-mono);
		font-size: 0.74rem;
		margin-bottom: 0.35rem;
	}

	.reply-body {
		color: var(--text-secondary);
		font-size: 0.9rem;
	}
</style>
