<script lang="ts">
import type { Snippet } from "svelte";

interface Props {
	label: string;
	collapseLabel?: string;
	defaultOpen?: boolean;
	children: Snippet;
}

const { label, collapseLabel = "fold context", defaultOpen = false, children }: Props = $props();
// svelte-ignore state_referenced_locally
let open = $state(defaultOpen);
</script>

<div class="folded" class:is-open={open}>
	<button
		class="folded-trigger"
		type="button"
		aria-expanded={open}
		onclick={() => {
			open = !open;
		}}
	>
		<span class="rule" aria-hidden="true"></span>
		<span class="pill">
			<span class="dots" aria-hidden="true">···</span>
			<span>{open ? collapseLabel : label}</span>
			<span class="dots" aria-hidden="true">···</span>
		</span>
		<span class="rule" aria-hidden="true"></span>
	</button>

	{#if open}
		<div class="folded-content">
			{@render children()}
		</div>
	{/if}
</div>

<style>
	.folded {
		margin-top: 1rem;
	}

	.folded-trigger {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		width: 100%;
		padding: 0.45rem 0;
		border: 0;
		background: transparent;
		color: var(--text-muted);
		font-family: var(--font-mono);
		font-size: 0.78rem;
		cursor: pointer;
	}

	.folded-trigger:hover {
		color: var(--accent);
	}

	.rule {
		flex: 1;
		height: 1px;
		border-top: 1px dashed var(--border-subtle);
	}

	.folded-trigger:hover .rule {
		border-top-color: var(--border-focused);
	}

	.pill {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		padding: 0.15rem 0.55rem;
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-sm);
		background: var(--bg);
		white-space: nowrap;
	}

	.folded-trigger:hover .pill {
		border-color: var(--border-focused);
	}

	.dots {
		color: var(--line-number);
	}

	.folded-content {
		margin-top: 0.75rem;
		padding: 1rem 1.15rem;
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-md);
		background: var(--bg);
		color: var(--text-secondary);
		font-size: 0.92rem;
	}
</style>
