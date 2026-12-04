<script lang="ts">
import type { ThreadBlock } from "#lib/tui/fixtures.ts";
import TwinCodeSpans from "./TwinCodeSpans.svelte";

interface Props {
	blocks: readonly ThreadBlock[];
	compact?: boolean;
}

const { blocks, compact = false }: Props = $props();
</script>

<div class="blocks" class:is-compact={compact}>
	{#each blocks as block, blockIndex (blockIndex)}
		{#if block.kind === "paragraph"}
			<p class="para">
				{#each block.segments as seg, segIndex (segIndex)}{#if seg.kind === "code"}<code>{seg.value}</code>{:else if seg.kind === "bold"}<strong>{seg.value}</strong>{:else}{seg.value}{/if}{/each}
			</p>
		{:else if block.kind === "bullets"}
			<ul class="bullets">
				{#each block.items as item, itemIndex (itemIndex)}
					<li>
						{#each item as seg, segIndex (segIndex)}{#if seg.kind === "code"}<code>{seg.value}</code>{:else if seg.kind === "bold"}<strong>{seg.value}</strong>{:else}{seg.value}{/if}{/each}
					</li>
				{/each}
			</ul>
		{:else}
			<div class="codeblock">
				<div class="code-lang">{block.language}</div>
				{#each block.lines as line, lineIndex (lineIndex)}
					<div class="code-line"><TwinCodeSpans spans={line} /></div>
				{/each}
			</div>
		{/if}
	{/each}
</div>

<style>
	.blocks {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		font-family: var(--font-mono);
		font-size: 0.76rem;
		line-height: 1.5;
		color: var(--text-primary);
	}

	.blocks.is-compact {
		gap: 0.25rem;
		font-size: 0.72rem;
		line-height: 1.42;
	}

	.para {
		margin: 0;
	}

	.bullets {
		margin: 0;
		padding-left: 1rem;
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
	}

	.bullets li::marker {
		color: var(--text-muted);
	}

	code {
		color: var(--inline-code-fg);
		font-size: inherit;
	}

	strong {
		font-weight: 600;
		color: var(--text-primary);
	}

	.codeblock {
		border-left: 2px solid var(--border);
		background: var(--surface-code);
		padding: 0.35rem 0.55rem;
		overflow-x: auto;
	}

	.code-lang {
		color: var(--text-muted);
		font-style: italic;
		font-size: 0.68rem;
		margin-bottom: 0.15rem;
	}

	.code-line {
		white-space: pre;
	}
</style>
