<script lang="ts">
import LumiereTwin from "#lib/components/tui/LumiereTwin.svelte";
import { theme } from "#lib/theme/theme.svelte.ts";

const wordmarkSrc = $derived(
	theme.mode === "dark" ? "/brand/logo-wordmark-dark.svg" : "/brand/logo-wordmark-light.svg",
);
const markSrc = $derived(theme.mode === "dark" ? "/brand/logo-dark.svg" : "/brand/logo-light.svg");

const CHAT_MESSAGES = [
	{ author: "you", text: "In cart.ts, should free shipping check subtotal after discount?" },
	{ author: "you", text: "Also in coupon.ts, clamp rate to 0..1" },
	{ author: "agent", text: "Updated both files and adjusted the test suite." },
	{ author: "you", text: "Wait — which line changed for the discount check?" },
] as const;

const ANCHORED_THREADS = [
	{
		anchor: "src/cart.ts:57",
		state: "awaiting",
		text: "Apply free shipping after discount?",
	},
	{
		anchor: "src/coupon.ts:14",
		state: "resolved",
		text: "Clamp coupon rate to 0..1",
	},
	{
		anchor: "tests/cart.test.ts:22",
		state: "resolved",
		text: "Cover net-amount threshold",
	},
] as const;

const CODE_SOURCES = [
	{ cmd: "lumiere diff", note: "Git & Jujutsu" },
	{ cmd: "--stacked", note: "Commit stacks" },
	{ cmd: "--pr 123", note: "GitHub PR sync" },
	{ cmd: "workspace/", note: "Multi-repo" },
] as const;
</script>

<svelte:head>
	<title>Lumiere — A diff-native interface to your coding agent</title>
	<meta
		name="description"
		content="A diff-native interface to your coding agent. Discussions organized by diff in the terminal."
	/>
</svelte:head>

<main class="home">
	<section class="hero" aria-label="Introduction">
		<div class="hero-center">
			<h1 class="hero-brand">
				<img class="hero-logo" src={wordmarkSrc} alt="lumiere" />
			</h1>
			<p class="hero-tagline">A diff-native interface to your coding agent.</p>
			<div class="hero-actions">
				<a class="btn-primary" href="/docs/getting-started/installation/">Install</a>
				<a class="btn-secondary" href="/docs/">Documentation</a>
			</div>
		</div>

		<a class="scroll-cue" href="#preview" aria-label="Scroll to interactive preview">↓</a>
	</section>

	<section id="preview" class="preview-stage" aria-label="Interactive preview">
		<LumiereTwin />
	</section>

	<section class="band" aria-labelledby="band-diff-chat">
		<div class="band-head">
			<h2 id="band-diff-chat">Organized by diff, not one chat stream</h2>
			<p>
				Linear chats tangle every file and edit into one scrollback. Lumiere anchors each
				discussion to its hunk so you resolve them independently.
			</p>
		</div>

		<div class="compare-diagram">
			<div class="diagram-panel is-muted">
				<div class="panel-bar">
					<span>LINEAR CHAT</span>
					<span class="panel-meta">1 thread · mixed context</span>
				</div>
				<div class="chat-stream">
					{#each CHAT_MESSAGES as msg (msg.text)}
						<div class="chat-row">
							<span class="chat-author" class:is-agent={msg.author === "agent"}>{msg.author}</span>
							<span class="chat-text">{msg.text}</span>
						</div>
					{/each}
				</div>
			</div>

			<div class="diagram-panel is-focused">
				<div class="panel-bar">
					<span class="panel-title-amber">
						<span class="amber-dot" aria-hidden="true"></span>
						<span>LUMIERE · DIFF-ANCHORED</span>
					</span>
					<span class="panel-meta">same agent session</span>
				</div>
				<div class="thread-list">
					{#each ANCHORED_THREADS as item (item.anchor)}
						<div class="thread-row" class:is-resolved={item.state === "resolved"}>
							<div class="thread-top">
								<code class="thread-anchor">{item.anchor}</code>
								<span
									class="thread-badge"
									class:is-awaiting={item.state === "awaiting"}
									class:is-resolved={item.state === "resolved"}
								>
									{item.state === "resolved" ? "✓ resolved" : "awaiting reply"}
								</span>
							</div>
							<div class="thread-text">{item.text}</div>
						</div>
					{/each}
				</div>
			</div>
		</div>
	</section>

	<section class="band" aria-labelledby="band-client">
		<div class="band-head">
			<h2 id="band-client">A review client for your agent session</h2>
			<p>
				Keep your agent running where it lives. Lumiere attaches beside it on any branch, commit
				stack, pull request, or multi-repo workspace.
			</p>
		</div>

		<div class="topology">
			<div class="topo-node">
				<div class="topo-label">YOUR CODE</div>
				<ul class="topo-list">
					{#each CODE_SOURCES as source (source.cmd)}
						<li>
							<code>{source.cmd}</code>
							<span>{source.note}</span>
						</li>
					{/each}
				</ul>
			</div>

			<div class="topo-arrow" aria-hidden="true">
				<svg viewBox="0 0 44 16" width="44" height="16" fill="none">
					<line x1="0" y1="8" x2="38" y2="8" stroke="currentColor" stroke-width="1.2" />
					<path d="M33 3.5L39 8L33 12.5" stroke="currentColor" stroke-width="1.2" />
				</svg>
			</div>

			<div class="topo-core">
				<img src={markSrc} alt="" width="28" height="28" aria-hidden="true" />
				<div class="topo-core-name">lumiere</div>
				<div class="topo-core-sub">hunks-only · local threads</div>
			</div>

			<div class="topo-arrow" aria-hidden="true">
				<svg viewBox="0 0 44 16" width="44" height="16" fill="none">
					<path d="M11 3.5L5 8L11 12.5" stroke="currentColor" stroke-width="1.2" />
					<line x1="6" y1="8" x2="38" y2="8" stroke="currentColor" stroke-width="1.2" />
					<path d="M33 3.5L39 8L33 12.5" stroke="currentColor" stroke-width="1.2" />
				</svg>
			</div>

			<div class="topo-node">
				<div class="topo-label">YOUR AGENT SESSION</div>
				<div class="topo-group">
					<span class="topo-sublabel">AGENTS</span>
					<span class="topo-items">pi · Claude Code · Codex · Antigravity · OpenCode</span>
				</div>
				<div class="topo-group">
					<span class="topo-sublabel">TERMINALS & MULTIPLEXERS</span>
					<span class="topo-items">Rex · Herdr · tmux · Zellij · cmux · Kitty · iTerm2</span>
				</div>
			</div>
		</div>
	</section>

	<section class="band" aria-labelledby="band-perf">
		<div class="band-head">
			<h2 id="band-perf">Fast and quiet</h2>
			<p>
				Written in Rust with lazy file loading, on-demand Tree-sitter, and event-driven redraws.
			</p>
		</div>

		<div class="perf-grid">
			<div class="perf-card">
				<div class="perf-label">STARTUP</div>
				<div class="perf-value">~22 ms</div>
				<div class="perf-detail">Small, 300-file, or 360k-line repos</div>
				<svg class="perf-gauge" viewBox="0 0 240 24" aria-hidden="true">
					<line x1="0" y1="10" x2="240" y2="10" class="gauge-track" />
					<rect x="0" y="7" width="12" height="6" rx="1.5" class="gauge-fill" />
					<text x="0" y="23" class="gauge-tick">0 ms</text>
					<text x="240" y="23" text-anchor="end" class="gauge-tick">500 ms</text>
				</svg>
			</div>

			<div class="perf-card">
				<div class="perf-label">RUNTIME</div>
				<div class="perf-value">1.9 ms · 0.0%</div>
				<div class="perf-detail">Median scroll frame · idle CPU in <code>--watch</code></div>
				<svg class="perf-gauge" viewBox="0 0 240 24" aria-hidden="true">
					<polyline
						points="0,12 42,12 45,3 48,12 114,12 117,5 120,12 186,12 189,4 192,12 240,12"
						fill="none"
						class="gauge-pulse"
					/>
					<text x="0" y="23" class="gauge-tick">idle</text>
					<text x="240" y="23" text-anchor="end" class="gauge-tick">redraw on event</text>
				</svg>
			</div>

			<div class="perf-card">
				<div class="perf-label">MEMORY</div>
				<div class="perf-value">12 MB</div>
				<div class="perf-detail">Baseline RSS · lazy blobs &amp; grammars</div>
				<svg class="perf-gauge" viewBox="0 0 240 24" aria-hidden="true">
					<line x1="0" y1="10" x2="240" y2="10" class="gauge-track" />
					<rect x="0" y="7" width="15" height="6" rx="1.5" class="gauge-fill" />
					<text x="0" y="23" class="gauge-tick">0 MB</text>
					<text x="240" y="23" text-anchor="end" class="gauge-tick">200 MB</text>
				</svg>
			</div>
		</div>

		<a class="band-link" href="/docs/architecture/performance/">Benchmarks &amp; methodology →</a>
	</section>

	<div class="colophon">
		<span class="colophon-meta">lumiere · MIT License</span>
		<div class="colophon-links">
			<a href="/docs/getting-started/installation/">Install</a>
			<a href="/docs/">Documentation</a>
			<a href="https://github.com/aduverger/lumiere" rel="noreferrer" target="_blank">GitHub</a>
		</div>
	</div>
</main>

<style>
	.home {
		width: 100%;
	}

	/* Screen 1: Full-height minimal hero */
	.hero {
		position: relative;
		min-height: calc(100svh - var(--statusbar-height));
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 3rem 1.5rem 5rem;
		text-align: center;
	}

	.hero-center {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1.5rem;
		max-width: 560px;
	}

	.hero-brand {
		margin: 0;
		line-height: 0;
	}

	.hero-logo {
		display: block;
		height: clamp(46px, 6.4vw, 68px);
		width: auto;
	}

	.hero-tagline {
		margin: 0;
		font-size: clamp(1.06rem, 1.8vw, 1.24rem);
		font-weight: 400;
		line-height: 1.5;
		letter-spacing: -0.01em;
		color: var(--text-secondary);
	}

	.hero-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.75rem;
		margin-top: 0.5rem;
	}

	.btn-primary,
	.btn-secondary {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 132px;
		padding: 0.62rem 1.25rem;
		border-radius: var(--radius-sm);
		font-family: var(--font-mono);
		font-size: 0.84rem;
		font-weight: 500;
		text-decoration: none;
		transition: border-color 120ms ease, opacity 120ms ease, color 120ms ease;
	}

	.btn-primary {
		border: 1px solid var(--text-primary);
		background: var(--text-primary);
		color: var(--bg);
	}

	.btn-primary:hover {
		opacity: 0.88;
		text-decoration: none;
	}

	.btn-secondary {
		border: 1px solid var(--border);
		background: transparent;
		color: var(--text-secondary);
	}

	.btn-secondary:hover {
		border-color: var(--border-focused);
		color: var(--text-primary);
		text-decoration: none;
	}

	.scroll-cue {
		position: absolute;
		bottom: 1.75rem;
		left: 50%;
		transform: translateX(-50%);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 32px;
		height: 32px;
		color: var(--line-number);
		font-family: var(--font-mono);
		font-size: 0.9rem;
		text-decoration: none;
	}

	.scroll-cue:hover {
		color: var(--accent);
		text-decoration: none;
	}

	/* Scroll stop 1: Mini-TUI */
	.preview-stage {
		max-width: 1120px;
		margin: 0 auto;
		padding: 3.5rem 1.5rem 5.5rem;
	}

	/* Architectural bands */
	.band {
		max-width: 1040px;
		margin: 0 auto;
		padding: 5rem 1.5rem;
		border-top: 1px solid var(--border-subtle);
	}

	.band-head {
		max-width: 58ch;
		margin-bottom: 2.25rem;
	}

	.band-head h2 {
		font-size: clamp(1.35rem, 2.4vw, 1.72rem);
		font-weight: 600;
		letter-spacing: -0.02em;
		line-height: 1.2;
		color: var(--text-primary);
		margin-bottom: 0.65rem;
	}

	.band-head p {
		color: var(--text-secondary);
		font-size: 0.98rem;
		line-height: 1.6;
	}

	/* Band 1: Linear chat vs Diff-anchored threads */
	.compare-diagram {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.25rem;
	}

	.diagram-panel {
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-md);
		background: var(--surface-code);
		overflow: hidden;
	}

	.diagram-panel.is-focused {
		border-color: var(--border-focused);
		background: var(--bg);
	}

	.panel-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.55rem 0.9rem;
		border-bottom: 1px solid var(--border-subtle);
		background: var(--surface-raised);
		font-family: var(--font-mono);
		font-size: 0.7rem;
		letter-spacing: 0.06em;
		color: var(--text-muted);
	}

	.diagram-panel.is-focused .panel-bar {
		background: var(--selection-bg);
	}

	.panel-title-amber {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		color: var(--text-primary);
	}

	.amber-dot {
		width: 6px;
		height: 6px;
		background: var(--accent-brand);
	}

	.panel-meta {
		letter-spacing: 0;
		color: var(--line-number);
	}

	.chat-stream {
		padding: 0.9rem;
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
	}

	.chat-row {
		display: grid;
		grid-template-columns: 44px minmax(0, 1fr);
		gap: 0.65rem;
		align-items: baseline;
		font-size: 0.84rem;
		line-height: 1.45;
		color: var(--text-muted);
	}

	.chat-row:last-child {
		opacity: 0.72;
	}

	.chat-author {
		font-family: var(--font-mono);
		font-size: 0.72rem;
		color: var(--line-number);
	}

	.chat-author.is-agent {
		color: var(--text-muted);
	}

	.thread-list {
		padding: 0.85rem;
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
	}

	.thread-row {
		padding: 0.6rem 0.75rem;
		border: 1px solid var(--border-subtle);
		border-left: 2px solid var(--accent-brand);
		border-radius: var(--radius-sm);
		background: var(--surface-code);
	}

	.thread-row.is-resolved {
		border-left-color: var(--added);
		opacity: 0.85;
	}

	.thread-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		margin-bottom: 0.25rem;
		font-family: var(--font-mono);
		font-size: 0.72rem;
	}

	.thread-anchor {
		color: var(--inline-code-fg);
		font-size: 0.72rem;
	}

	.thread-badge {
		color: var(--text-muted);
	}

	.thread-badge.is-awaiting {
		color: var(--accent);
	}

	.thread-badge.is-resolved {
		color: var(--added);
	}

	.thread-text {
		font-size: 0.84rem;
		color: var(--text-primary);
		line-height: 1.4;
	}

	/* Band 2: Code -> Lumiere <-> Agent Session topology */
	.topology {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto auto auto minmax(0, 1fr);
		align-items: center;
		gap: 0.85rem;
	}

	.topo-node {
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-md);
		background: var(--surface-code);
		padding: 1rem 1.1rem;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		height: 100%;
		justify-content: center;
	}

	.topo-label {
		font-family: var(--font-mono);
		font-size: 0.68rem;
		letter-spacing: 0.08em;
		color: var(--line-number);
	}

	.topo-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.48rem;
	}

	.topo-list li {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.75rem;
		font-size: 0.82rem;
	}

	.topo-list code {
		color: var(--text-primary);
		font-size: 0.78rem;
	}

	.topo-list span {
		color: var(--text-muted);
		font-size: 0.78rem;
		text-align: right;
	}

	.topo-core {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.4rem;
		padding: 1.25rem 1.45rem;
		border: 1px solid var(--border-focused);
		border-radius: var(--radius-md);
		background: var(--selection-bg);
		text-align: center;
	}

	.topo-core-name {
		font-family: var(--font-mono);
		font-size: 0.92rem;
		font-weight: 600;
		color: var(--text-primary);
	}

	.topo-core-sub {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		color: var(--text-muted);
		white-space: nowrap;
	}

	.topo-arrow {
		color: var(--border);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.topo-group {
		display: flex;
		flex-direction: column;
		gap: 0.22rem;
	}

	.topo-sublabel {
		font-family: var(--font-mono);
		font-size: 0.66rem;
		letter-spacing: 0.07em;
		color: var(--accent);
	}

	.topo-items {
		font-family: var(--font-mono);
		font-size: 0.78rem;
		line-height: 1.55;
		color: var(--text-secondary);
	}

	/* Band 3: 3 aggregated performance metrics */
	.perf-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 1.1rem;
		margin-bottom: 1.35rem;
	}

	.perf-card {
		display: flex;
		flex-direction: column;
		padding: 1.1rem 1.15rem;
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-md);
		background: var(--surface-code);
	}

	.perf-label {
		font-family: var(--font-mono);
		font-size: 0.68rem;
		letter-spacing: 0.08em;
		color: var(--line-number);
		margin-bottom: 0.45rem;
	}

	.perf-value {
		font-family: var(--font-mono);
		font-size: 1.5rem;
		font-weight: 600;
		letter-spacing: -0.02em;
		color: var(--text-primary);
		font-variant-numeric: tabular-nums;
		margin-bottom: 0.25rem;
	}

	.perf-detail {
		font-size: 0.84rem;
		color: var(--text-muted);
		margin-bottom: 1.15rem;
	}

	.perf-detail code {
		color: var(--inline-code-fg);
		font-size: 0.88em;
	}

	.perf-gauge {
		width: 100%;
		height: 24px;
		margin-top: auto;
		display: block;
	}

	.gauge-track {
		stroke: var(--border);
		stroke-width: 1.5;
	}

	.gauge-fill {
		fill: var(--accent-brand);
	}

	.gauge-pulse {
		stroke: var(--accent-brand);
		stroke-width: 1.5;
		stroke-linejoin: round;
	}

	.gauge-tick {
		fill: var(--line-number);
		font-family: var(--font-mono);
		font-size: 8.5px;
	}

	.band-link {
		display: inline-block;
		font-family: var(--font-mono);
		font-size: 0.82rem;
		color: var(--accent);
	}

	/* Quiet closing line */
	.colophon {
		max-width: 1040px;
		margin: 0 auto;
		padding: 2rem 1.5rem 3.5rem;
		border-top: 1px solid var(--border-subtle);
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		font-family: var(--font-mono);
		font-size: 0.78rem;
		color: var(--line-number);
	}

	.colophon-links {
		display: inline-flex;
		align-items: center;
		gap: 1.25rem;
	}

	.colophon-links a {
		color: var(--text-muted);
		text-decoration: none;
	}

	.colophon-links a:hover {
		color: var(--text-primary);
		text-decoration: none;
	}

	@media (max-width: 920px) {
		.topology {
			grid-template-columns: minmax(0, 1fr);
		}

		.topo-arrow {
			transform: rotate(90deg);
			padding: 0.2rem 0;
		}
	}

	@media (max-width: 780px) {
		.compare-diagram,
		.perf-grid {
			grid-template-columns: minmax(0, 1fr);
		}

		.band {
			padding: 3.5rem 1.15rem;
		}

		.preview-stage {
			padding: 2.5rem 1rem 4rem;
		}
	}
</style>
