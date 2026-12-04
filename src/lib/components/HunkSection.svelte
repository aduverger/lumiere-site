<script lang="ts">
import type { Snippet } from "svelte";

interface Props {
	index: string;
	eyebrow: string;
	title?: string;
	meta?: string;
	id?: string;
	children: Snippet;
}

const { index, eyebrow, title, meta, id, children }: Props = $props();
</script>

<section class="hunk" {id}>
	<header class="hunk-bar">
		<div class="hunk-heading">
			<span class="hunk-index" aria-hidden="true">{index}</span>
			<span class="hunk-sep" aria-hidden="true">/</span>
			<span class="hunk-eyebrow">{eyebrow}</span>
		</div>
		{#if meta}
			<span class="hunk-meta">{meta}</span>
		{/if}
	</header>
	<div class="hunk-body">
		{#if title}
			<h2 class="hunk-title">{title}</h2>
		{/if}
		{@render children()}
	</div>
</section>

<style>
	.hunk {
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-lg);
		background: var(--surface-code);
		overflow: hidden;
	}

	.hunk-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.65rem 1.25rem;
		border-bottom: 1px solid var(--border-subtle);
		background: var(--bg);
		font-family: var(--font-mono);
		font-size: 0.74rem;
		letter-spacing: 0.07em;
		text-transform: uppercase;
		color: var(--text-muted);
	}

	.hunk-heading {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		min-width: 0;
	}

	.hunk-index {
		color: var(--accent);
		font-weight: 600;
	}

	.hunk-sep {
		color: var(--line-number);
	}

	.hunk-eyebrow {
		color: var(--text-secondary);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.hunk-meta {
		color: var(--line-number);
		text-transform: none;
		letter-spacing: 0.02em;
		white-space: nowrap;
	}

	.hunk-body {
		padding: 1.75rem 1.5rem;
	}

	.hunk-title {
		font-size: clamp(1.3rem, 2.2vw, 1.65rem);
		font-weight: 600;
		line-height: 1.25;
		letter-spacing: -0.015em;
		margin-bottom: 1rem;
	}

	@media (max-width: 640px) {
		.hunk-bar {
			padding: 0.6rem 1rem;
		}

		.hunk-body {
			padding: 1.25rem 1rem;
		}
	}
</style>
