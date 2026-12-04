<script lang="ts">
import FoldedBlock from "#lib/components/FoldedBlock.svelte";
import HunkSection from "#lib/components/HunkSection.svelte";
import InstallTabs from "#lib/components/InstallTabs.svelte";
import Kbd from "#lib/components/Kbd.svelte";
import SplitPane from "#lib/components/SplitPane.svelte";
import ThreadNote from "#lib/components/ThreadNote.svelte";
import LumiereTwin from "#lib/components/tui/LumiereTwin.svelte";
import { theme } from "#lib/theme/theme.svelte.ts";

const benchmarkChartSrc = $derived(
	theme.mode === "dark" ? "/assets/benchmarks-dark.svg" : "/assets/benchmarks-light.svg",
);

const METRICS = [
	{ value: "21.7 ms", label: "Startup (small repo)", detail: "12.1 MB peak RSS" },
	{ value: "25.2 ms", label: "Startup (300 files)", detail: "33.8× faster than hunk" },
	{ value: "0.0%", label: "Idle CPU in --watch", detail: "Event-driven dirty redraws" },
	{ value: "1.9 ms", label: "Median scroll step", detail: "6,000-line file · 400 hunks" },
] as const;

const WORKFLOWS = [
	{
		tag: "GIT + JUJUTSU",
		title: "Native repository backends",
		command: "lumiere diff main..HEAD",
		description:
			"Reads Git via libgit2 and Jujutsu via jj-lib directly — uncommitted work, branches, commit ranges, or a single revision.",
	},
	{
		tag: "STACKED COMMITS",
		title: "Step through commit stacks",
		command: "lumiere diff main..HEAD --stacked",
		description:
			"Inspect each commit in a stack independently with Ctrl+h / Ctrl+l while keeping your sidebar and review context intact.",
	},
	{
		tag: "GITHUB PRS",
		title: "Bidirectional viewed-file sync",
		command: "lumiere diff --pr 42",
		description:
			"Review pull requests locally in your terminal and sync viewed-file checkmarks back to GitHub automatically.",
	},
	{
		tag: "WORKSPACES",
		title: "Multi-repository folders",
		command: "lumiere diff",
		description:
			"Launch inside a directory containing api/, web/, or mobile/. Switch repos with R without losing scroll positions or queued feedback.",
	},
] as const;

const NAV_BINDINGS = [
	{ keys: ["Tab"], label: "Toggle the file tree sidebar" },
	{ keys: ["z"], label: "Switch between hunks-only and full file" },
	{ keys: ["[", "]"], label: "Step across hunks and open threads" },
	{ keys: ["0", "-", "="], label: "Focus Old panel, New panel, or side-by-side" },
	{ keys: ["v"], label: "Mark the current file viewed (syncs on PRs)" },
	{ keys: ["Ctrl+f"], label: "Search across every changed file" },
] as const;

const AGENT_BINDINGS = [
	{ keys: ["i"], label: "Comment on a selection, hunk, or file" },
	{ keys: ["Enter"], label: "Send note immediately or open focused thread" },
	{ keys: ["Alt+Enter"], label: "Queue notes to batch across files or repos" },
	{ keys: ["s"], label: "Dispatch all queued notes in one prompt" },
	{ keys: ["A"], label: "Attach to any running coding agent" },
	{ keys: ["R"], label: "Switch repositories inside a workspace" },
] as const;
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
		<div class="hero-copy">
			<div class="hero-eyebrow">
				<span class="dot" aria-hidden="true"></span>
				<span>SIDE-BY-SIDE TERMINAL DIFF & AGENT REVIEW</span>
			</div>
			<h1>Review diffs in the terminal. Discuss them live with your agent.</h1>
			<p class="lead">
				Open uncommitted work, a feature branch, a GitHub pull request, or a multi-repo workspace.
				Leave inline comments right on the code and read your coding agent’s replies inside the
				diff.
			</p>
			<div class="hero-install">
				<InstallTabs />
			</div>
			<div class="hero-actions">
				<a class="action-primary" href="/docs/">Read the docs</a>
				<a
					class="action-secondary"
					href="https://github.com/aduverger/lumiere"
					rel="noreferrer"
					target="_blank"
				>
					Source on GitHub
				</a>
				<span class="hero-hint">
					Press <Kbd>/</Kbd> to search · <Kbd>t</Kbd> for theme · <Kbd>?</Kbd> for keys
				</span>
			</div>
		</div>

		<div class="hero-stage">
			<LumiereTwin />
			<p class="stage-caption">
				Interactive preview modeled on Lumiere’s terminal UI. Try clicking files, toggling
				<Kbd>Tab</Kbd> or <Kbd>z</Kbd>, stepping <Kbd>[</Kbd><Kbd>]</Kbd>, or asking
				<code>pi</code> to apply the fix.
			</p>
		</div>
	</section>

	<div class="stack">
		<HunkSection
			index="01"
			eyebrow="AGENT LOOP"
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
						Comment directly on a hunk, line range, or file. Send immediately with
						<Kbd>Enter</Kbd>, or queue notes across files with <Kbd>Alt+Enter</Kbd> and dispatch
						them together with <Kbd>s</Kbd>. Replies stream back into the same thread.
					</p>
				{/snippet}
			</SplitPane>

			<div class="section-note">
				<ThreadNote author="you" status="resolved" anchor="src/cart.ts:L57-58">
					<p>
						Keep <Kbd>Enter</Kbd> focused on sending right away, and use <Kbd>Alt+Enter</Kbd> to
						queue notes across files before dispatching with <Kbd>s</Kbd>.
					</p>
					{#snippet reply()}
						<p>
							Agent replies arrive via <code>lumiere thread reply</code> with full Markdown and
							fenced code blocks, while watch mode refreshes the diff as files change on disk.
						</p>
					{/snippet}
				</ThreadNote>
			</div>

			<FoldedBlock label="unfold 4 lines · supported agents & terminal multiplexers">
				<p>
					Lumiere detects running agents in your repository or workspace — including
					<strong>Pi</strong>, <strong>Claude Code</strong>, <strong>Codex</strong>, and
					<strong>Antigravity</strong> — across tmux, Zellij, WezTerm, Ghostty, and Kitty. Threads
					are stored locally and exposed through <code>lumiere thread list</code> and
					<code>lumiere thread reply</code>, with zero lock-in to any single model provider.
				</p>
			</FoldedBlock>
		</HunkSection>

		<HunkSection
			index="02"
			eyebrow="PERFORMANCE"
			title="Built in Rust to open in ~25 ms"
			meta="libgit2 · Tree-sitter · Ratatui"
		>
			<div class="metrics-grid">
				{#each METRICS as metric (metric.label)}
					<div class="metric-card">
						<div class="metric-value">{metric.value}</div>
						<div class="metric-label">{metric.label}</div>
						<div class="metric-detail">{metric.detail}</div>
					</div>
				{/each}
			</div>

			<figure class="bench-figure">
				<img
					class="bench-img"
					src={benchmarkChartSrc}
					alt="End-to-end PTY benchmark comparison of Lumiere against plannotator-tui, hunk, and lumen across startup time, UI latency, and baseline memory"
					width="920"
					height="940"
					loading="lazy"
				/>
			</figure>

			<FoldedBlock label="unfold 5 lines · benchmark methodology & key optimizations">
				<p>
					Measured with <code>bench/bench.py</code> inside a real 140×40 pseudo-terminal (median of
					5 runs, Linux aarch64 2 vCPU, warm page cache). Lumiere loads blobs lazily on demand,
					compiles Tree-sitter grammars once per language via <code>OnceLock</code>, computes
					repo-wide <code>+ / -</code> totals on a background thread, and skips redraws completely
					while idle so <code>--watch</code> uses 0.0% CPU.
				</p>
			</FoldedBlock>
		</HunkSection>

		<HunkSection
			index="03"
			eyebrow="WORKFLOWS"
			title="Git, Jujutsu, GitHub PRs, and multi-repo workspaces"
			meta="one binary"
		>
			<div class="workflow-grid">
				{#each WORKFLOWS as item (item.tag)}
					<div class="workflow-card">
						<div class="workflow-tag">{item.tag}</div>
						<h3>{item.title}</h3>
						<p>{item.description}</p>
						<div class="workflow-cmd">
							<span class="cmd-prompt" aria-hidden="true">$</span>
							<code>{item.command}</code>
						</div>
					</div>
				{/each}
			</div>
		</HunkSection>

		<HunkSection
			index="04"
			eyebrow="CRAFT"
			title="Keyboard-first navigation, mouse-friendly when you want it"
			meta="hunks-only default · mouse click & drag"
		>
			<SplitPane
				leftTitle="Navigation & views"
				rightTitle="Review & coding agents"
				leftMeta="single-key"
				rightMeta="live loop"
			>
				{#snippet left()}
					<ul class="binding-list">
						{#each NAV_BINDINGS as row (row.label)}
							<li class="binding-row">
								<span class="binding-keys">
									{#each row.keys as key (key)}
										<Kbd>{key}</Kbd>
									{/each}
								</span>
								<span class="binding-label">{row.label}</span>
							</li>
						{/each}
					</ul>
				{/snippet}
				{#snippet right()}
					<ul class="binding-list">
						{#each AGENT_BINDINGS as row (row.label)}
							<li class="binding-row">
								<span class="binding-keys">
									{#each row.keys as key (key)}
										<Kbd>{key}</Kbd>
									{/each}
								</span>
								<span class="binding-label">{row.label}</span>
							</li>
						{/each}
					</ul>
				{/snippet}
			</SplitPane>

			<div class="handoff">
				<div class="handoff-copy">
					<h3>Ready to review in the terminal?</h3>
					<p>
						Read the documentation for installation, agent setup, CLI flags, themes, and
						architecture internals.
					</p>
				</div>
				<div class="handoff-actions">
					<a class="action-primary" href="/docs/">Open documentation</a>
					<a
						class="action-secondary"
						href="https://github.com/aduverger/lumiere/releases"
						rel="noreferrer"
						target="_blank"
					>
						Latest release
					</a>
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
		padding: 2.25rem 1.5rem 4.75rem;
	}

	.hero {
		display: flex;
		flex-direction: column;
		gap: 1.85rem;
		margin-bottom: 3.5rem;
	}

	.hero-eyebrow {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		margin-bottom: 0.75rem;
		font-family: var(--font-mono);
		font-size: 0.74rem;
		letter-spacing: 0.08em;
		color: var(--text-muted);
	}

	.dot {
		width: 7px;
		height: 7px;
		background: var(--accent-brand);
	}

	h1 {
		max-width: 27ch;
		font-size: clamp(1.95rem, 3.6vw, 2.85rem);
		font-weight: 600;
		line-height: 1.1;
		letter-spacing: -0.025em;
		margin-bottom: 0.9rem;
	}

	.lead {
		max-width: 60ch;
		font-size: 1.04rem;
		color: var(--text-secondary);
		margin-bottom: 1.6rem;
	}

	.hero-install {
		max-width: 680px;
		margin-bottom: 1.15rem;
	}

	.hero-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem 1rem;
	}

	.action-primary,
	.action-secondary {
		display: inline-flex;
		align-items: center;
		padding: 0.48rem 0.95rem;
		border-radius: var(--radius-sm);
		font-family: var(--font-mono);
		font-size: 0.82rem;
		font-weight: 500;
		text-decoration: none;
	}

	.action-primary {
		border: 1px solid var(--border-focused);
		background: var(--selection-bg);
		color: var(--text-primary);
	}

	.action-primary:hover {
		border-color: var(--accent-brand);
		text-decoration: none;
	}

	.action-secondary {
		border: 1px solid var(--border-subtle);
		background: var(--surface-code);
		color: var(--text-secondary);
	}

	.action-secondary:hover {
		border-color: var(--border);
		color: var(--text-primary);
		text-decoration: none;
	}

	.hero-hint {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.35rem;
		font-family: var(--font-mono);
		font-size: 0.76rem;
		color: var(--text-muted);
	}

	.hero-stage {
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
	}

	.stage-caption {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.3rem;
		font-family: var(--font-mono);
		font-size: 0.74rem;
		color: var(--text-muted);
	}

	.stack {
		display: flex;
		flex-direction: column;
		gap: 2rem;
	}

	.pane-copy {
		color: var(--text-secondary);
		font-size: 0.94rem;
		line-height: 1.65;
	}

	.section-note {
		margin-top: 1.1rem;
	}

	.metrics-grid {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 0.85rem;
		margin-bottom: 1.25rem;
	}

	.metric-card {
		padding: 0.9rem 1rem;
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-md);
		background: var(--bg);
	}

	.metric-value {
		font-family: var(--font-mono);
		font-size: 1.35rem;
		font-weight: 600;
		color: var(--accent);
		font-variant-numeric: tabular-nums;
		margin-bottom: 0.2rem;
	}

	.metric-label {
		font-size: 0.88rem;
		font-weight: 500;
		color: var(--text-primary);
		margin-bottom: 0.15rem;
	}

	.metric-detail {
		font-family: var(--font-mono);
		font-size: 0.74rem;
		color: var(--text-muted);
	}

	.bench-figure {
		margin: 0;
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-md);
		background: var(--bg);
		padding: 0.75rem;
		overflow: hidden;
	}

	.bench-img {
		display: block;
		width: 100%;
		max-width: 860px;
		height: auto;
		margin: 0 auto;
	}

	.workflow-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1rem;
	}

	.workflow-card {
		display: flex;
		flex-direction: column;
		padding: 1.05rem 1.1rem;
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-md);
		background: var(--bg);
	}

	.workflow-tag {
		font-family: var(--font-mono);
		font-size: 0.68rem;
		letter-spacing: 0.08em;
		color: var(--accent);
		margin-bottom: 0.35rem;
	}

	.workflow-card h3 {
		font-size: 0.98rem;
		font-weight: 600;
		margin-bottom: 0.4rem;
	}

	.workflow-card p {
		flex: 1;
		color: var(--text-secondary);
		font-size: 0.9rem;
		line-height: 1.6;
		margin-bottom: 0.85rem;
	}

	.workflow-cmd {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.45rem 0.65rem;
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-sm);
		background: var(--surface-code);
		font-family: var(--font-mono);
		font-size: 0.78rem;
		overflow-x: auto;
	}

	.cmd-prompt {
		color: var(--accent);
		user-select: none;
	}

	.workflow-cmd code {
		color: var(--text-primary);
		font-size: inherit;
	}

	.binding-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
	}

	.binding-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		font-size: 0.86rem;
	}

	.binding-keys {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		flex-shrink: 0;
	}

	.binding-label {
		color: var(--text-secondary);
		text-align: right;
	}

	.handoff {
		margin-top: 1.25rem;
		padding: 1.15rem 1.25rem;
		border: 1px solid var(--border-focused);
		border-radius: var(--radius-md);
		background: var(--bg);
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}

	.handoff-copy h3 {
		font-size: 1rem;
		font-weight: 600;
		margin-bottom: 0.25rem;
	}

	.handoff-copy p {
		color: var(--text-secondary);
		font-size: 0.9rem;
	}

	.handoff-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.65rem;
	}

	code {
		color: var(--inline-code-fg);
		font-size: 0.88em;
	}

	@media (max-width: 900px) {
		.metrics-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (max-width: 720px) {
		.page {
			padding: 2rem 1rem 3.5rem;
		}

		.workflow-grid {
			grid-template-columns: minmax(0, 1fr);
		}

		.metrics-grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
