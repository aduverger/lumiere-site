<script lang="ts">
import LumiereTwin from "#lib/components/tui/LumiereTwin.svelte";
import TwinCodeSpans from "#lib/components/tui/TwinCodeSpans.svelte";
import { theme } from "#lib/theme/theme.svelte.ts";
import type { CodeSpan } from "#lib/tui/fixtures.ts";

const wordmarkSrc = $derived(
	theme.mode === "dark" ? "/brand/logo-wordmark-dark.svg" : "/brand/logo-wordmark-light.svg",
);
const markSrc = $derived(theme.mode === "dark" ? "/brand/logo-dark.svg" : "/brand/logo-light.svg");

interface CanvasDiffRow {
	readonly id: string;
	readonly num?: number;
	readonly kind: "context" | "add" | "del" | "fold" | "file";
	readonly indent?: number;
	readonly label?: string;
	readonly spans?: readonly CodeSpan[];
}

const HERO_CANVAS_ROWS: readonly CanvasDiffRow[] = [
	{ id: "f1", kind: "file", label: "src/coupon.ts  +14 -0" },
	{
		id: "c1",
		num: 12,
		kind: "context",
		spans: [
			{ text: "export function ", kind: "kw" },
			{ text: "parseCoupon", kind: "fn" },
			{ text: "(code: ", kind: "punct" },
			{ text: "string", kind: "type" },
			{ text: ", rate: ", kind: "punct" },
			{ text: "number", kind: "type" },
			{ text: "): ", kind: "punct" },
			{ text: "Coupon", kind: "type" },
			{ text: " {", kind: "punct" },
		],
	},
	{
		id: "c2",
		num: 13,
		kind: "add",
		indent: 1,
		spans: [
			{ text: "if", kind: "kw" },
			{ text: " (rate <= ", kind: "punct" },
			{ text: "0", kind: "num" },
			{ text: " || rate > ", kind: "op" },
			{ text: "1", kind: "num" },
			{ text: ") ", kind: "punct" },
			{ text: "throw new ", kind: "kw" },
			{ text: "RangeError", kind: "type" },
			{ text: '("invalid coupon rate");', kind: "str" },
		],
	},
	{
		id: "c3",
		num: 14,
		kind: "add",
		indent: 1,
		spans: [
			{ text: "return", kind: "kw" },
			{ text: " { code: code.", kind: "punct" },
			{ text: "trim", kind: "fn" },
			{ text: "().", kind: "punct" },
			{ text: "toUpperCase", kind: "fn" },
			{ text: "(), rate };", kind: "punct" },
		],
	},
	{ id: "c4", num: 15, kind: "context", spans: [{ text: "}", kind: "punct" }] },
	{ id: "fold1", kind: "fold", label: "·· 28 unchanged lines" },
	{ id: "f2", kind: "file", label: "src/cart.ts  +20 -3" },
	{
		id: "r1",
		num: 49,
		kind: "context",
		spans: [
			{ text: "discount", kind: "fn" },
			{ text: "(): ", kind: "punct" },
			{ text: "Money", kind: "type" },
			{ text: " {", kind: "punct" },
		],
	},
	{
		id: "r2",
		num: 50,
		kind: "add",
		indent: 1,
		spans: [
			{ text: "if", kind: "kw" },
			{ text: " (!", kind: "punct" },
			{ text: "this", kind: "kw" },
			{ text: ".coupon) ", kind: "punct" },
			{ text: "return ", kind: "kw" },
			{ text: "zero", kind: "fn" },
			{ text: '("EUR");', kind: "str" },
		],
	},
	{
		id: "r3",
		num: 51,
		kind: "add",
		indent: 1,
		spans: [
			{ text: "return ", kind: "kw" },
			{ text: "multiply", kind: "fn" },
			{ text: "(", kind: "punct" },
			{ text: "this", kind: "kw" },
			{ text: ".", kind: "punct" },
			{ text: "subtotal", kind: "fn" },
			{ text: "(), ", kind: "punct" },
			{ text: "this", kind: "kw" },
			{ text: ".coupon.rate);", kind: "punct" },
		],
	},
	{ id: "r4", num: 52, kind: "context", spans: [{ text: "}", kind: "punct" }] },
	{
		id: "r5",
		num: 56,
		kind: "context",
		spans: [
			{ text: "shipping", kind: "fn" },
			{ text: "(): ", kind: "punct" },
			{ text: "Money", kind: "type" },
			{ text: " {", kind: "punct" },
		],
	},
	{
		id: "r6",
		num: 41,
		kind: "del",
		indent: 1,
		spans: [
			{ text: "return", kind: "kw" },
			{ text: " { ", kind: "punct" },
			{ text: "amount", kind: "member" },
			{ text: ": ", kind: "punct" },
			{ text: "490", kind: "num", emphasis: true },
			{ text: ", ", kind: "punct" },
			{ text: "currency", kind: "member" },
			{ text: ": ", kind: "punct" },
			{ text: '"EUR"', kind: "str" },
			{ text: " };", kind: "punct" },
		],
	},
	{
		id: "r7",
		num: 57,
		kind: "add",
		indent: 1,
		spans: [
			{ text: "const", kind: "kw" },
			{ text: " free " },
			{ text: "=", kind: "op" },
			{ text: " " },
			{ text: "this", kind: "kw" },
			{ text: ".", kind: "punct" },
			{ text: "subtotal", kind: "fn" },
			{ text: "().", kind: "punct" },
			{ text: "amount", kind: "member" },
			{ text: " >= ", kind: "op" },
			{ text: "5000", kind: "num" },
			{ text: ";", kind: "punct" },
		],
	},
	{
		id: "r8",
		num: 58,
		kind: "add",
		indent: 1,
		spans: [
			{ text: "return", kind: "kw" },
			{ text: " { ", kind: "punct" },
			{ text: "amount", kind: "member" },
			{ text: ": ", kind: "punct" },
			{ text: "free ? ", emphasis: true },
			{ text: "0", kind: "num", emphasis: true },
			{ text: " : ", kind: "punct", emphasis: true },
			{ text: "490", kind: "num" },
			{ text: ", ", kind: "punct" },
			{ text: "currency", kind: "member" },
			{ text: ": ", kind: "punct" },
			{ text: '"EUR"', kind: "str" },
			{ text: " };", kind: "punct" },
		],
	},
	{ id: "r9", num: 59, kind: "context", spans: [{ text: "}", kind: "punct" }] },
	{ id: "fold2", kind: "fold", label: "·· 19 unchanged lines" },
	{ id: "f3", kind: "file", label: "tests/cart.test.ts  +16 -0" },
	{
		id: "t1",
		num: 19,
		kind: "add",
		spans: [
			{ text: "it", kind: "fn" },
			{ text: '("checks free shipping threshold after coupon", () => {', kind: "str" },
		],
	},
	{
		id: "t2",
		num: 20,
		kind: "add",
		indent: 1,
		spans: [
			{ text: "const", kind: "kw" },
			{ text: " cart " },
			{ text: "=", kind: "op" },
			{ text: " new ", kind: "kw" },
			{ text: "Cart", kind: "type" },
			{ text: "();", kind: "punct" },
		],
	},
	{
		id: "t3",
		num: 21,
		kind: "add",
		indent: 1,
		spans: [
			{ text: "cart.", kind: "punct" },
			{ text: "applyCoupon", kind: "fn" },
			{ text: "(", kind: "punct" },
			{ text: "parseCoupon", kind: "fn" },
			{ text: '("SAVE10", ', kind: "str" },
			{ text: "0.1", kind: "num" },
			{ text: "));", kind: "punct" },
		],
	},
	{
		id: "t4",
		num: 22,
		kind: "add",
		indent: 1,
		spans: [
			{ text: "expect", kind: "fn" },
			{ text: "(cart.", kind: "punct" },
			{ text: "shipping", kind: "fn" },
			{ text: "().", kind: "punct" },
			{ text: "amount", kind: "member" },
			{ text: ").", kind: "punct" },
			{ text: "toBe", kind: "fn" },
			{ text: "(", kind: "punct" },
			{ text: "490", kind: "num" },
			{ text: ");", kind: "punct" },
		],
	},
	{ id: "t5", num: 23, kind: "add", spans: [{ text: "});", kind: "punct" }] },
];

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
	<title>Lumiere — Your agent, inside the diff</title>
	<meta
		name="description"
		content="A diff-native interface to your coding agent. Discussions organized by diff in the terminal."
	/>
</svelte:head>

<main class="home">
	<section class="hero" aria-label="Introduction">
		<div class="hero-canvas" aria-hidden="true">
			<div class="canvas-rows">
				{#each HERO_CANVAS_ROWS as row (row.id)}
					{#if row.kind === "file"}
						<div class="canvas-file">{row.label}</div>
					{:else if row.kind === "fold"}
						<div class="canvas-fold">{row.label}</div>
					{:else}
						<div
							class="canvas-line"
							class:is-add={row.kind === "add"}
							class:is-del={row.kind === "del"}
						>
							<span class="canvas-gutter">{row.num ?? ""}</span>
							<span class="canvas-sign">
								{row.kind === "add" ? "+" : row.kind === "del" ? "-" : ""}
							</span>
							<span
								class="canvas-src"
								style={row.indent ? `padding-left: ${row.indent * 1.4}rem` : undefined}
							>
								{#if row.spans}
									<TwinCodeSpans
										spans={row.spans}
										wordHighlight={row.kind === "add"
											? "added"
											: row.kind === "del"
												? "deleted"
												: null}
									/>
								{/if}
							</span>
						</div>
					{/if}
				{/each}
			</div>

			<div class="canvas-vignette"></div>

			<div class="canvas-threads">
				<div class="hero-thread is-quiet is-top">
					<div class="ht-head">
						<code class="ht-anchor">src/coupon.ts:13–14</code>
						<span class="ht-resolved">✓ resolved</span>
					</div>
					<p class="ht-body">Clamp coupon rate to <code>(0, 1]</code> before normalizing the code.</p>
				</div>

				<div class="hero-thread is-active">
					<div class="ht-head">
						<span class="ht-anchor-active">
							<span class="amber-dot"></span>
							<code>src/cart.ts:57–58</code>
						</span>
						<span class="ht-agent">pi · idle</span>
					</div>
					<div class="ht-turn">
						<span class="ht-author">you</span>
						<p>
							Free shipping from 50 EUR — should this check <code>subtotal()</code> after
							<code>discount()</code>?
						</p>
					</div>
					<div class="ht-turn is-reply">
						<span class="ht-author is-agent">pi</span>
						<p>
							Apply the threshold after <code>discount()</code>. Want me to patch
							<code>shipping()</code> and add a test?
						</p>
					</div>
				</div>

				<div class="hero-thread is-quiet is-bottom">
					<div class="ht-head">
						<code class="ht-anchor">tests/cart.test.ts:22</code>
						<span class="ht-resolved">✓ resolved</span>
					</div>
					<p class="ht-body">Added regression case for 52 EUR subtotal with 10% coupon.</p>
				</div>
			</div>
		</div>

		<div class="hero-inner">
			<div class="hero-copy">
				<img class="hero-logo" src={wordmarkSrc} alt="lumiere" />

				<h1 class="hero-title">
					<span class="title-primary">Your agent,</span>
					<span class="title-muted">inside the diff.</span>
				</h1>

				<p class="hero-tagline">
					A diff-native interface to your coding agent session. Continue the discussion directly on
					the lines that changed.
				</p>

				<div class="hero-actions">
					<a class="btn-primary" href="/docs/getting-started/installation/">Install</a>
					<a class="btn-secondary" href="/docs/">Documentation</a>
				</div>

				<p class="hero-platforms">macOS &amp; Linux · Git · Jujutsu · GitHub PRs</p>
			</div>
		</div>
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

	/* Unified full-bleed diff canvas hero */
	.hero {
		position: relative;
		min-height: calc(100svh - var(--statusbar-height));
		display: flex;
		align-items: center;
		overflow: hidden;
		border-bottom: 1px solid var(--border-subtle);
	}

	.hero-canvas {
		position: absolute;
		inset: 0;
		pointer-events: none;
		user-select: none;
		overflow: hidden;
	}

	.canvas-rows {
		position: absolute;
		top: -1rem;
		right: -4rem;
		bottom: -1rem;
		left: 36%;
		display: flex;
		flex-direction: column;
		justify-content: center;
		font-family: var(--font-mono);
		font-size: 0.86rem;
		line-height: 2.05;
		opacity: 0.82;
	}

	.canvas-file {
		padding: 0.2rem 1.25rem 0.2rem 4.2rem;
		font-size: 0.72rem;
		letter-spacing: 0.04em;
		color: var(--line-number);
		border-top: 1px solid var(--border-subtle);
		margin-top: 0.35rem;
	}

	.canvas-fold {
		padding: 0.1rem 1.25rem 0.1rem 4.2rem;
		font-size: 0.72rem;
		color: var(--line-number);
		font-style: italic;
	}

	.canvas-line {
		display: grid;
		grid-template-columns: 44px 22px minmax(0, 1fr);
		align-items: baseline;
		white-space: pre;
	}

	.canvas-line.is-add {
		background: var(--diff-added-bg);
	}

	.canvas-line.is-del {
		background: var(--diff-deleted-bg);
	}

	.canvas-gutter {
		text-align: right;
		padding-right: 0.65rem;
		font-size: 0.74rem;
		color: var(--line-number);
	}

	.canvas-sign {
		text-align: center;
		font-size: 0.78rem;
	}

	.canvas-line.is-add .canvas-gutter,
	.canvas-line.is-add .canvas-sign {
		background: var(--diff-added-gutter-bg);
		color: var(--diff-added-gutter-fg);
	}

	.canvas-line.is-del .canvas-gutter,
	.canvas-line.is-del .canvas-sign {
		background: var(--diff-deleted-gutter-bg);
		color: var(--diff-deleted-gutter-fg);
	}

	.canvas-src {
		padding-left: 0.75rem;
	}

	.canvas-vignette {
		position: absolute;
		inset: 0;
		background:
			linear-gradient(
				90deg,
				var(--bg) 0%,
				var(--bg) 35%,
				color-mix(in srgb, var(--bg) 72%, transparent) 47%,
				transparent 64%,
				color-mix(in srgb, var(--bg) 28%, transparent) 100%
			),
			linear-gradient(
				180deg,
				var(--bg) 0%,
				transparent 12%,
				transparent 86%,
				var(--bg) 100%
			);
	}

	.canvas-threads {
		position: absolute;
		top: 0;
		right: clamp(1.5rem, 4vw, 4.5rem);
		bottom: 0;
		width: min(540px, 44vw);
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 1.5rem;
	}

	.hero-thread {
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-sm);
		background: color-mix(in srgb, var(--bg) 92%, transparent);
		backdrop-filter: blur(8px);
		overflow: hidden;
	}

	.hero-thread.is-quiet {
		opacity: 0.68;
		border-left: 2px solid var(--added);
		padding: 0.7rem 0.9rem;
		width: 82%;
	}

	.hero-thread.is-top {
		align-self: flex-end;
	}

	.hero-thread.is-bottom {
		align-self: flex-start;
		margin-left: 1.5rem;
	}

	.hero-thread.is-active {
		border: 1px solid var(--border-focused);
		border-left: 3px solid var(--accent-brand);
		background: var(--bg);
		box-shadow:
			0 24px 64px rgba(0, 0, 0, 0.36),
			0 0 0 1px color-mix(in srgb, var(--accent-brand) 16%, transparent);
	}

	:global(:root[data-theme="light"]) .hero-thread.is-active {
		box-shadow:
			0 18px 44px rgba(41, 45, 48, 0.12),
			0 0 0 1px color-mix(in srgb, var(--accent-brand) 22%, transparent);
	}

	.ht-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		font-family: var(--font-mono);
		font-size: 0.72rem;
	}

	.hero-thread.is-active .ht-head {
		padding: 0.5rem 0.9rem;
		border-bottom: 1px solid var(--border-subtle);
		background: var(--selection-bg);
	}

	.ht-anchor {
		color: var(--inline-code-fg);
		font-size: 0.72rem;
	}

	.ht-anchor-active {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		color: var(--text-primary);
	}

	.ht-anchor-active code {
		color: var(--text-primary);
		font-size: 0.72rem;
	}

	.ht-resolved {
		color: var(--added);
	}

	.ht-agent {
		color: var(--accent);
	}

	.ht-body {
		margin: 0.35rem 0 0;
		font-size: 0.84rem;
		line-height: 1.45;
		color: var(--text-secondary);
	}

	.ht-body code,
	.ht-turn code {
		font-family: var(--font-mono);
		font-size: 0.88em;
		color: var(--inline-code-fg);
	}

	.ht-turn {
		padding: 0.72rem 0.9rem;
		display: flex;
		flex-direction: column;
		gap: 0.22rem;
	}

	.ht-turn.is-reply {
		border-top: 1px solid var(--border-subtle);
		background: var(--surface-code);
	}

	.ht-author {
		font-family: var(--font-mono);
		font-size: 0.72rem;
		font-weight: 600;
		color: var(--text-muted);
	}

	.ht-author.is-agent {
		color: var(--accent);
	}

	.ht-turn p {
		margin: 0;
		font-size: 0.88rem;
		line-height: 1.5;
		color: var(--text-secondary);
	}

	/* Foreground left column directly on unified canvas */
	.hero-inner {
		position: relative;
		z-index: 2;
		width: 100%;
		max-width: 1360px;
		margin: 0 auto;
		padding: 4rem clamp(1.5rem, 5vw, 5rem);
	}

	.hero-copy {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		max-width: 540px;
	}

	.hero-logo {
		display: block;
		height: 30px;
		width: auto;
		margin-bottom: 2.25rem;
	}

	.hero-title {
		margin: 0 0 1.4rem;
		display: flex;
		flex-direction: column;
		font-size: clamp(2.85rem, 5.4vw, 4.85rem);
		font-weight: 600;
		line-height: 1.03;
		letter-spacing: -0.04em;
	}

	.title-primary {
		color: var(--text-primary);
	}

	.title-muted {
		color: var(--text-muted);
	}

	.hero-tagline {
		margin: 0 0 2rem;
		max-width: 40ch;
		font-size: clamp(1rem, 1.35vw, 1.14rem);
		line-height: 1.58;
		color: var(--text-secondary);
	}

	.hero-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
		margin-bottom: 2rem;
	}

	.btn-primary,
	.btn-secondary {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 132px;
		padding: 0.68rem 1.35rem;
		border-radius: var(--radius-sm);
		font-family: var(--font-mono);
		font-size: 0.86rem;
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
		background: color-mix(in srgb, var(--bg) 78%, transparent);
		color: var(--text-primary);
	}

	.btn-secondary:hover {
		border-color: var(--border-focused);
		color: var(--accent);
		text-decoration: none;
	}

	.hero-platforms {
		margin: 0;
		font-family: var(--font-mono);
		font-size: 0.74rem;
		color: var(--line-number);
	}

	/* Scroll stop 1: Mini-TUI */
	.preview-stage {
		max-width: 1120px;
		margin: 0 auto;
		padding: 5rem 1.5rem 5.5rem;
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
		flex-shrink: 0;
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

	@media (max-width: 1040px) {
		.canvas-threads {
			display: none;
		}

		.canvas-rows {
			left: 12%;
			opacity: 0.24;
		}

		.canvas-vignette {
			background: linear-gradient(
				90deg,
				var(--bg) 0%,
				color-mix(in srgb, var(--bg) 88%, transparent) 55%,
				color-mix(in srgb, var(--bg) 55%, transparent) 100%
			);
		}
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
