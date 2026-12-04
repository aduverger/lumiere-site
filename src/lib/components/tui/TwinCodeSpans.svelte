<script lang="ts">
import type { CodeSpan } from "#lib/tui/fixtures.ts";

interface Props {
	spans: readonly CodeSpan[];
	wordHighlight?: "added" | "deleted" | null;
}

const { spans, wordHighlight = null }: Props = $props();
</script>

{#each spans as span, index (index)}<span
		class={`tok-${span.kind ?? "plain"}`}
		class:word-added={span.emphasis && wordHighlight === "added"}
		class:word-deleted={span.emphasis && wordHighlight === "deleted"}
	>{span.text}</span>{/each}

<style>
	.tok-plain {
		color: var(--text-primary);
	}

	.tok-kw {
		color: var(--syn-keyword);
	}

	.tok-fn {
		color: var(--syn-function);
	}

	.tok-type {
		color: var(--syn-type);
	}

	.tok-str {
		color: var(--syn-string);
	}

	.tok-num {
		color: var(--syn-number);
	}

	.tok-member {
		color: var(--syn-member);
	}

	.tok-op {
		color: var(--syn-operator);
	}

	.tok-punct {
		color: var(--syn-punctuation);
	}

	.tok-comment {
		color: var(--syn-comment);
	}

	.word-added {
		background: var(--diff-added-word-bg);
		border-radius: 2px;
	}

	.word-deleted {
		background: var(--diff-deleted-word-bg);
		border-radius: 2px;
	}
</style>
