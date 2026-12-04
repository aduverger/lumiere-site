<script lang="ts">
import type { Snippet } from "svelte";

interface Props {
	children: Snippet;
}

const { children }: Props = $props();
</script>

<kbd class="kbd">{@render children()}</kbd>

<style>
	.kbd {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 1.4em;
		padding: 0.08rem 0.38rem;
		border: 1px solid var(--border);
		border-radius: 3px;
		background: var(--surface-raised);
		box-shadow: inset 0 -1px 0 var(--border-subtle);
		color: var(--text-secondary);
		font-family: var(--font-mono);
		font-size: 0.75rem;
		font-weight: 500;
		line-height: 1.25;
		white-space: nowrap;
	}
</style>
