<script lang="ts">
import type { Snippet } from "svelte";

interface Props {
	leftTitle: string;
	rightTitle: string;
	leftMeta?: string;
	rightMeta?: string;
	left: Snippet;
	right: Snippet;
}

const { leftTitle, rightTitle, leftMeta, rightMeta, left, right }: Props = $props();
</script>

<div class="split">
	<div class="pane pane-left">
		<div class="pane-header">
			<span class="pane-title">{leftTitle}</span>
			{#if leftMeta}
				<span class="pane-meta">{leftMeta}</span>
			{/if}
		</div>
		<div class="pane-body">
			{@render left()}
		</div>
	</div>

	<div class="pane pane-right">
		<div class="pane-header">
			<span class="pane-title pane-title-accent">{rightTitle}</span>
			{#if rightMeta}
				<span class="pane-meta">{rightMeta}</span>
			{/if}
		</div>
		<div class="pane-body">
			{@render right()}
		</div>
	</div>
</div>

<style>
	.split {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-md);
		background: var(--bg);
		overflow: hidden;
	}

	.pane {
		min-width: 0;
		display: flex;
		flex-direction: column;
	}

	.pane-left {
		border-right: 1px solid var(--border-subtle);
	}

	.pane-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.5rem 0.95rem;
		border-bottom: 1px solid var(--border-subtle);
		background: var(--surface-code);
		font-family: var(--font-mono);
		font-size: 0.74rem;
	}

	.pane-title {
		color: var(--text-secondary);
		font-weight: 500;
	}

	.pane-title-accent {
		color: var(--accent);
	}

	.pane-meta {
		color: var(--line-number);
	}

	.pane-body {
		padding: 1rem 1.05rem;
		flex: 1;
	}

	@media (max-width: 768px) {
		.split {
			grid-template-columns: minmax(0, 1fr);
		}

		.pane-left {
			border-right: 0;
			border-bottom: 1px solid var(--border-subtle);
		}
	}
</style>
