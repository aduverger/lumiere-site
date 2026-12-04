<script lang="ts">
import FoldedBlock from "#lib/components/FoldedBlock.svelte";
import HunkSection from "#lib/components/HunkSection.svelte";
import InstallTabs from "#lib/components/InstallTabs.svelte";
import Kbd from "#lib/components/Kbd.svelte";
import SplitPane from "#lib/components/SplitPane.svelte";
import ThreadNote from "#lib/components/ThreadNote.svelte";
</script>

<svelte:head>
	<title>Lumiere — Review diffs in the terminal</title>
	<meta
		name="description"
		content="Review diffs in the terminal and discuss them live with your coding agent."
	/>
</svelte:head>

<main class="page">
	<section class="hero">
		<div class="hero-eyebrow">
			<span class="dot" aria-hidden="true"></span>
			<span>SIDE-BY-SIDE TERMINAL DIFF & AGENT REVIEW</span>
		</div>
		<h1>Review diffs in the terminal and discuss them live with your coding agent.</h1>
		<p class="lead">
			Open uncommitted work, a branch, a GitHub pull request, or a multi-repo workspace. Leave
			inline comments on hunks or line selections and read your agent’s replies right inside the
			diff.
		</p>
		<div class="hero-install">
			<InstallTabs />
		</div>
		<div class="hero-actions">
			<a class="action-primary" href="/docs">Read the docs</a>
			<span class="hero-hint">
				Press <Kbd>/</Kbd> to search or <Kbd>?</Kbd> for keyboard shortcuts
			</span>
		</div>
	</section>

	<div class="stack">
		<HunkSection
			index="01"
			eyebrow="REVIEW LOOP"
			title="Two-way threads anchored directly to the code"
			meta="you ↔ agent"
		>
			<SplitPane
				leftTitle="Before · copy-pasting diffs into chat"
				rightTitle="Lumiere · inline threads in the terminal"
				leftMeta="context lost"
				rightMeta="live reply"
			>
				{#snippet left()}
					<p class="pane-copy">
						Switch out of your diff, paste file paths and line numbers into an agent prompt, wait
						for edits, then re-open <code>git diff</code> to remember which hunks you already
						checked.
					</p>
				{/snippet}
				{#snippet right()}
					<p class="pane-copy">
						Comment directly on a hunk or line range, queue several notes with
						<Kbd>Alt+Enter</Kbd> or send immediately with <Kbd>Enter</Kbd>, and watch your agent
						reply in the same thread.
					</p>
				{/snippet}
			</SplitPane>

			<div class="section-note">
				<ThreadNote author="you" status="resolved" anchor="src/ui/input.rs:412">
					<p>
						Keep <Kbd>Enter</Kbd> focused on sending right away, and use <Kbd>Alt+Enter</Kbd> to
						batch notes.
					</p>
					{#snippet reply()}
						<p>
							Updated <code>AnnotationEditor</code>: <Kbd>Enter</Kbd> dispatches to the attached
							agent, <Kbd>Alt+Enter</Kbd> queues, and <Kbd>s</Kbd> sends the whole workspace batch
							together.
						</p>
					{/snippet}
				</ThreadNote>
			</div>

			<FoldedBlock label="unfold 4 lines · how agent replies stay in sync">
				<p>
					Your coding agent reads open threads through <code>lumiere thread list</code> and posts
					Markdown answers via <code>lumiere thread reply</code>. Lumiere watches the review store
					with 0% idle CPU and updates the diff live.
				</p>
			</FoldedBlock>
		</HunkSection>

		<HunkSection
			index="02"
			eyebrow="ARCHITECTURE"
			title="Fast enough to stay in your terminal"
			meta="Rust · ~25 ms · Git + jj"
		>
			<div class="pillars">
				<div class="pillar">
					<h3>Hunks-only by default</h3>
					<p>
						Folds unchanged code with three lines of context around each change, while keeping
						anchored review threads visible. Press <Kbd>z</Kbd> for full-file mode.
					</p>
				</div>
				<div class="pillar">
					<h3>Git, Jujutsu, and GitHub PRs</h3>
					<p>
						Reads repositories natively via <code>libgit2</code> and <code>jj-lib</code>, with
						bidirectional viewed-file sync for GitHub pull requests.
					</p>
				</div>
				<div class="pillar">
					<h3>Multi-repository workspaces</h3>
					<p>
						Open a folder holding several repositories and switch with <Kbd>R</Kbd> without losing
						scroll positions, threads, or viewed markers.
					</p>
				</div>
			</div>
		</HunkSection>
	</div>
</main>

<style>
	.page {
		max-width: var(--max-content-width);
		width: 100%;
		margin: 0 auto;
		padding: 3.25rem 1.5rem 4.5rem;
	}

	.hero {
		margin-bottom: 3rem;
	}

	.hero-eyebrow {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		margin-bottom: 1rem;
		font-family: var(--font-mono);
		font-size: 0.75rem;
		letter-spacing: 0.08em;
		color: var(--text-muted);
	}

	.dot {
		width: 7px;
		height: 7px;
		background: var(--accent-brand);
	}

	h1 {
		max-width: 24ch;
		font-size: clamp(2rem, 3.8vw, 3rem);
		font-weight: 600;
		line-height: 1.12;
		letter-spacing: -0.025em;
		margin-bottom: 1.1rem;
	}

	.lead {
		max-width: 60ch;
		font-size: 1.05rem;
		color: var(--text-secondary);
		margin-bottom: 1.75rem;
	}

	.hero-install {
		max-width: 680px;
		margin-bottom: 1.25rem;
	}

	.hero-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1.1rem;
	}

	.action-primary {
		display: inline-flex;
		align-items: center;
		padding: 0.5rem 0.95rem;
		border: 1px solid var(--border-focused);
		border-radius: var(--radius-sm);
		background: var(--selection-bg);
		color: var(--text-primary);
		font-family: var(--font-mono);
		font-size: 0.82rem;
		font-weight: 500;
		text-decoration: none;
	}

	.action-primary:hover {
		border-color: var(--accent-brand);
		text-decoration: none;
	}

	.hero-hint {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		font-family: var(--font-mono);
		font-size: 0.78rem;
		color: var(--text-muted);
	}

	.stack {
		display: flex;
		flex-direction: column;
		gap: 1.75rem;
	}

	.pane-copy {
		color: var(--text-secondary);
		font-size: 0.94rem;
		line-height: 1.65;
	}

	.section-note {
		margin-top: 1.1rem;
	}

	.pillars {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 1rem;
	}

	.pillar {
		padding: 1rem 1.05rem;
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-md);
		background: var(--bg);
	}

	.pillar h3 {
		font-size: 0.96rem;
		font-weight: 600;
		margin-bottom: 0.45rem;
	}

	.pillar p {
		color: var(--text-secondary);
		font-size: 0.9rem;
		line-height: 1.6;
	}

	code {
		color: var(--inline-code-fg);
		font-size: 0.88em;
	}

	@media (max-width: 820px) {
		.page {
			padding: 2.25rem 1rem 3.5rem;
		}

		.pillars {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
