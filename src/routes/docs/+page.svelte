<script lang="ts">
import HunkSection from "#lib/components/HunkSection.svelte";
import InstallTabs from "#lib/components/InstallTabs.svelte";
import Kbd from "#lib/components/Kbd.svelte";
import ThreadNote from "#lib/components/ThreadNote.svelte";
</script>

<svelte:head>
	<title>Introduction — Lumiere Docs</title>
	<meta
		name="description"
		content="Lumiere documentation — installation, diff navigation, review threads, coding agents, and workspaces."
	/>
</svelte:head>

<article class="doc">
	<header class="doc-header">
		<span class="doc-path">GETTING STARTED / introduction.md</span>
		<h1>Introduction</h1>
		<p class="doc-lead">
			Lumiere is a fast, side-by-side terminal diff viewer built for reviewing code with a coding
			agent.
		</p>
	</header>

	<div class="doc-blocks">
		<InstallTabs />

		<ThreadNote author="lumiere" status="tip">
			<p>
				Navigate this docs shell just like Lumiere: press <Kbd>Tab</Kbd> to toggle the file tree,
				<Kbd>/</Kbd> to jump to a page, <Kbd>t</Kbd> to switch Carbon / Warm Paper, and <Kbd>?</Kbd>
				for all shortcuts.
			</p>
		</ThreadNote>

		<HunkSection index="01" eyebrow="DOCS MIGRATION" title="Documentation structure">
			<p class="doc-copy">
				The file tree on the left mirrors the complete Lumiere guide across Getting Started, User
				Guide, Reference, and Architecture &amp; Internals. Full Markdown pages land in the next
				milestone on top of this shell.
			</p>
		</HunkSection>
	</div>
</article>

<style>
	.doc-header {
		margin-bottom: 2rem;
		padding-bottom: 1.25rem;
		border-bottom: 1px solid var(--border-subtle);
	}

	.doc-path {
		display: inline-block;
		margin-bottom: 0.5rem;
		font-family: var(--font-mono);
		font-size: 0.74rem;
		letter-spacing: 0.06em;
		color: var(--text-muted);
	}

	h1 {
		font-size: clamp(1.75rem, 3vw, 2.3rem);
		font-weight: 600;
		letter-spacing: -0.02em;
		line-height: 1.18;
		margin-bottom: 0.65rem;
	}

	.doc-lead {
		color: var(--text-secondary);
		font-size: 1.02rem;
	}

	.doc-blocks {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}

	.doc-copy {
		color: var(--text-secondary);
		font-size: 0.94rem;
	}
</style>
