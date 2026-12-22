<script lang="ts">
import type { ThreadsTab } from "#lib/tui/state.svelte.ts";

interface Props {
	filename: string;
	viewed: boolean;
	added: number;
	removed: number;
	unreadCount?: number;
	focusLabel: string;
	statusNotice: string | null;
	onOpenThreads?: (tab?: ThreadsTab) => void;
}

const {
	filename,
	viewed,
	added,
	removed,
	unreadCount = 0,
	focusLabel,
	statusNotice,
	onOpenThreads,
}: Props = $props();
</script>

<div class="tui-footer">
	<div class="left">
		<span class="branch-pill">main</span>
		<span class="filename">{filename}</span>
		{#if viewed}
			<span class="viewed" aria-label="Viewed">✓</span>
		{/if}
		<span class="stat-add">+{added}</span>
		<span class="stat-del">-{removed}</span>
		<span class="agent">· pi idle</span>
		{#if unreadCount > 0}
			<span class="unread-sep" aria-hidden="true">·</span>
			<button
				type="button"
				class="unread"
				tabindex="-1"
				aria-label={`Open ${unreadCount} unread thread${unreadCount === 1 ? "" : "s"}`}
				onclick={() => onOpenThreads?.("unread")}
			>
				{unreadCount} unread
			</button>
		{/if}
	</div>
	<div class="right">
		{#if statusNotice}
			<span class="notice">{statusNotice}</span>
		{:else}
			<span class="focus">{focusLabel}</span>
		{/if}
	</div>
</div>

<style>
	.tui-footer {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.32rem 0.45rem 0.05rem;
		font-family: var(--font-mono);
		font-size: 0.73rem;
		color: var(--text-muted);
		overflow-x: auto;
		white-space: nowrap;
	}

	.left,
	.right {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
	}

	.branch-pill {
		padding: 0.05rem 0.45rem;
		background: var(--surface-raised);
		color: var(--text-secondary);
	}

	.filename {
		color: var(--text-secondary);
	}

	.viewed,
	.stat-add {
		color: var(--added);
	}

	.stat-del {
		color: var(--deleted);
	}

	.notice,
	.unread,
	.unread-sep {
		color: var(--accent);
	}

	.unread {
		appearance: none;
		border: 0;
		padding: 0;
		background: transparent;
		font: inherit;
		cursor: pointer;
	}

	.unread:hover {
		text-decoration: underline;
	}

	.focus {
		color: var(--text-muted);
	}
</style>
