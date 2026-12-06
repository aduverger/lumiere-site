<script lang="ts">
import LumiereTwin from "#lib/components/tui/LumiereTwin.svelte";
import TwinCodeSpans from "#lib/components/tui/TwinCodeSpans.svelte";
import type { CodeSpan } from "#lib/tui/fixtures.ts";

interface SideCell {
	readonly num?: number;
	readonly kind: "context" | "add" | "del" | "hatch";
	readonly indent?: number;
	readonly spans?: readonly CodeSpan[];
}

function wordHighlightFor(kind: SideCell["kind"]): "added" | "deleted" | null {
	if (kind === "add") {
		return "added";
	}
	if (kind === "del") {
		return "deleted";
	}
	return null;
}

interface PairedDiffRow {
	readonly id: string;
	readonly kind: "file" | "fold" | "code" | "resolved-note" | "active-thread";
	readonly oldLabel?: string;
	readonly newLabel?: string;
	readonly activeHunk?: "start" | "mid";
	readonly old?: SideCell;
	readonly next?: SideCell;
}

const HERO_DIFF_ROWS: readonly PairedDiffRow[] = [
	{ id: "f1", kind: "file", oldLabel: "src/coupon.ts", newLabel: "src/coupon.ts  +6 -2" },
	{
		id: "c1",
		kind: "code",
		old: {
			num: 12,
			kind: "context",
			spans: [
				{ text: "function ", kind: "kw" },
				{ text: "parseCoupon", kind: "fn" },
				{ text: "(code: ", kind: "punct" },
				{ text: "string", kind: "type" },
				{ text: ", rate: ", kind: "punct" },
				{ text: "number", kind: "type" },
				{ text: ") {", kind: "punct" },
			],
		},
		next: {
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
	},
	{
		id: "c2",
		kind: "code",
		old: { kind: "hatch" },
		next: {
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
	},
	{
		id: "c3",
		kind: "code",
		old: {
			num: 13,
			kind: "del",
			indent: 1,
			spans: [
				{ text: "return", kind: "kw" },
				{ text: " { code, rate };", kind: "punct" },
			],
		},
		next: {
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
	},
	{
		id: "n1",
		kind: "resolved-note",
		newLabel: "Clamp coupon rate to (0, 1] before normalizing",
	},
	{
		id: "c4",
		kind: "code",
		old: { num: 14, kind: "context", spans: [{ text: "}", kind: "punct" }] },
		next: { num: 15, kind: "context", spans: [{ text: "}", kind: "punct" }] },
	},
	{
		id: "fold1",
		kind: "fold",
		oldLabel: "·· 28 unchanged lines",
		newLabel: "·· 28 unchanged lines",
	},
	{ id: "f2", kind: "file", oldLabel: "src/cart.ts", newLabel: "src/cart.ts  +20 -3" },
	{
		id: "r1",
		kind: "code",
		old: {
			num: 36,
			kind: "context",
			spans: [
				{ text: "discount", kind: "fn" },
				{ text: "(): ", kind: "punct" },
				{ text: "Money", kind: "type" },
				{ text: " {", kind: "punct" },
			],
		},
		next: {
			num: 49,
			kind: "context",
			spans: [
				{ text: "discount", kind: "fn" },
				{ text: "(): ", kind: "punct" },
				{ text: "Money", kind: "type" },
				{ text: " {", kind: "punct" },
			],
		},
	},
	{
		id: "r2",
		kind: "code",
		old: {
			num: 37,
			kind: "del",
			indent: 1,
			spans: [
				{ text: "return", kind: "kw" },
				{ text: " { ", kind: "punct" },
				{ text: "amount", kind: "member" },
				{ text: ": ", kind: "punct" },
				{ text: "0", kind: "num", emphasis: true },
				{ text: ", ", kind: "punct" },
				{ text: "currency", kind: "member" },
				{ text: ": ", kind: "punct" },
				{ text: '"EUR"', kind: "str" },
				{ text: " };", kind: "punct" },
			],
		},
		next: {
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
	},
	{
		id: "r3",
		kind: "code",
		old: { kind: "hatch" },
		next: {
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
	},
	{
		id: "r4",
		kind: "code",
		old: { num: 38, kind: "context", spans: [{ text: "}", kind: "punct" }] },
		next: { num: 52, kind: "context", spans: [{ text: "}", kind: "punct" }] },
	},
	{
		id: "r5",
		kind: "code",
		old: {
			num: 40,
			kind: "context",
			spans: [
				{ text: "shipping", kind: "fn" },
				{ text: "(): ", kind: "punct" },
				{ text: "Money", kind: "type" },
				{ text: " {", kind: "punct" },
			],
		},
		next: {
			num: 56,
			kind: "context",
			spans: [
				{ text: "shipping", kind: "fn" },
				{ text: "(): ", kind: "punct" },
				{ text: "Money", kind: "type" },
				{ text: " {", kind: "punct" },
			],
		},
	},
	{
		id: "r6",
		kind: "code",
		activeHunk: "start",
		old: { kind: "hatch" },
		next: {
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
	},
	{
		id: "r7",
		kind: "code",
		activeHunk: "mid",
		old: { kind: "hatch" },
		next: {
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
	},
	{ id: "t-active", kind: "active-thread" },
	{
		id: "r8",
		kind: "code",
		old: { num: 42, kind: "context", spans: [{ text: "}", kind: "punct" }] },
		next: { num: 59, kind: "context", spans: [{ text: "}", kind: "punct" }] },
	},
	{
		id: "fold2",
		kind: "fold",
		oldLabel: "·· 19 unchanged lines",
		newLabel: "·· 19 unchanged lines",
	},
	{
		id: "f3",
		kind: "file",
		oldLabel: "tests/cart.test.ts",
		newLabel: "tests/cart.test.ts  +16 -2",
	},
	{
		id: "t1",
		kind: "code",
		old: {
			num: 18,
			kind: "del",
			spans: [
				{ text: "it", kind: "fn" },
				{ text: '("charges flat shipping", () => {', kind: "str" },
			],
		},
		next: {
			num: 19,
			kind: "add",
			spans: [
				{ text: "it", kind: "fn" },
				{ text: '("checks free shipping threshold after coupon", () => {', kind: "str" },
			],
		},
	},
	{
		id: "t2",
		kind: "code",
		old: {
			num: 19,
			kind: "del",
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
		next: {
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
	},
	{
		id: "t3",
		kind: "code",
		old: { kind: "hatch" },
		next: {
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
	},
	{
		id: "t4",
		kind: "code",
		old: { kind: "hatch" },
		next: {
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
	},
	{
		id: "n2",
		kind: "resolved-note",
		newLabel: "Verify 50 EUR threshold after 10% coupon",
	},
	{
		id: "t5",
		kind: "code",
		old: { num: 20, kind: "context", spans: [{ text: "});", kind: "punct" }] },
		next: { num: 23, kind: "context", spans: [{ text: "});", kind: "punct" }] },
	},
];

const CHAT_MESSAGES = [
	{ author: "you", text: "In cart.ts, should free shipping check subtotal after discount?" },
	{ author: "you", text: "Also in coupon.ts, clamp rate to 0..1" },
	{ author: "agent", text: "Updated both files and adjusted the test suite." },
	{ author: "you", text: "Wait, which line changed for the discount check?" },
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

let previewStageEl = $state<HTMLElement | undefined>(undefined);
let showHeroCue = $state(false);
let heroCueTimer: ReturnType<typeof setTimeout> | undefined;

const HERO_CUE_TIMEOUT_MS = 4500;

function revealHeroCue(): void {
	showHeroCue = true;
	if (heroCueTimer !== undefined) {
		clearTimeout(heroCueTimer);
	}
	heroCueTimer = setTimeout(() => {
		heroCueTimer = undefined;
		showHeroCue = false;
	}, HERO_CUE_TIMEOUT_MS);
}

function hideHeroCue(): void {
	if (heroCueTimer !== undefined) {
		clearTimeout(heroCueTimer);
		heroCueTimer = undefined;
	}
	showHeroCue = false;
}

function scrollToTui(event: MouseEvent): void {
	if (event.currentTarget instanceof HTMLElement) {
		event.currentTarget.blur();
	}
	hideHeroCue();
	previewStageEl?.scrollIntoView({ behavior: "smooth", block: "start" });
}

$effect(() => {
	return () => {
		if (heroCueTimer !== undefined) {
			clearTimeout(heroCueTimer);
		}
	};
});
</script>

<svelte:head>
	<title>Lumiere · Your agent, inside the diff</title>
	<meta
		name="description"
		content="A diff-native interface to your coding agent. Discussions organized by diff in the terminal."
	/>
</svelte:head>

{#snippet sideCell(
	cell: SideCell | undefined,
	side: "old" | "new",
	activeHunk?: "start" | "mid",
)}
	{#if !cell}
		<div class="diff-cell is-empty" class:is-old={side === "old"} class:is-new={side === "new"}></div>
	{:else if cell.kind === "hatch"}
		<div class="diff-cell is-hatch" class:is-old={side === "old"} class:is-new={side === "new"}></div>
	{:else}
		<div
			class="diff-cell is-line"
			class:is-old={side === "old"}
			class:is-new={side === "new"}
			class:is-add={cell.kind === "add"}
			class:is-del={cell.kind === "del"}
			class:is-active-hunk={side === "new" && Boolean(activeHunk)}
			class:is-hunk-start={side === "new" && activeHunk === "start"}
			class:is-hunk-mid={side === "new" && activeHunk === "mid"}
		>
			<span class="cell-gutter">{cell.num ?? ""}</span>
			<span
				class="cell-src"
				style={cell.indent ? `padding-left: ${cell.indent * 1.35 + 0.75}rem` : undefined}
			>
				{#if cell.spans}
					<TwinCodeSpans spans={cell.spans} wordHighlight={wordHighlightFor(cell.kind)} />
				{/if}
			</span>
		</div>
	{/if}
{/snippet}

<main class="home">
	<section
		class="hero"
		aria-label="Introduction"
		onmousemove={revealHeroCue}
		onmouseleave={hideHeroCue}
	>
		<div class="hero-canvas" aria-hidden="true">
			<div class="diff-field">
				<div class="split-rows">
					{#each HERO_DIFF_ROWS as row (row.id)}
						{#if row.kind === "file"}
							<div class="split-row is-file">
								<div class="file-cell is-old">{row.oldLabel}</div>
								<div class="file-cell is-new">{row.newLabel}</div>
							</div>
						{:else if row.kind === "fold"}
							<div class="split-row is-fold">
								<div class="fold-cell is-old">{row.oldLabel}</div>
								<div class="fold-cell is-new">{row.newLabel}</div>
							</div>
						{:else if row.kind === "resolved-note"}
							<div class="split-row">
								<div class="diff-cell is-old is-empty"></div>
								<div class="inline-resolved">
									<span class="ir-check">✓ resolved</span>
									<span class="ir-sep">·</span>
									<span class="ir-text">{row.newLabel}</span>
								</div>
							</div>
						{:else if row.kind === "active-thread"}
							<div class="split-row">
								<div class="diff-cell is-old is-empty"></div>
								<div class="inline-thread-row">
									<div class="inline-thread">
										<div class="it-folded">⋯ 2 earlier comments (enter to view)</div>
										<div class="it-turn">
											<div class="it-meta">
												<span class="it-author">you</span>
												<span class="it-sep">·</span>
												<span>17:16</span>
											</div>
											<p>
												Should free shipping check <code>subtotal()</code> after
												<code>discount()</code>?
											</p>
										</div>
										<div class="it-turn is-reply">
											<div class="it-meta">
												<span class="it-author is-agent">pi</span>
												<span class="it-sep">·</span>
												<span>17:16</span>
											</div>
											<p>
												Apply the threshold after <code>discount()</code>. Want me to patch
												<code>shipping()</code> and add a test?
											</p>
										</div>
									</div>
								</div>
							</div>
						{:else}
							<div class="split-row">
								{@render sideCell(row.old, "old", row.activeHunk)}
								{@render sideCell(row.next, "new", row.activeHunk)}
							</div>
						{/if}
					{/each}
				</div>
			</div>
			<div class="beam-wash"></div>
		</div>

		<div class="hero-inner">
			<div class="hero-copy">
				<img class="hero-logo" src="/brand/logo-wordmark-dark.svg" alt="lumiere" />

				<h1 class="hero-title">
					<span>Your agent,</span>
					<span>inside the diff.</span>
				</h1>

				<p class="hero-tagline">
					A diff-native interface to your coding agent session. Continue the discussion directly on
					the lines that changed.
				</p>

				<div class="hero-actions">
					<a class="btn-primary" href="/docs/getting-started/installation/">Install</a>
					<a class="btn-secondary" href="/docs/">Documentation</a>
				</div>
			</div>
		</div>

		<button
			type="button"
			class="hero-cue"
			class:is-visible={showHeroCue}
			aria-label="Scroll to interactive TUI preview"
			onclick={scrollToTui}
		>
			<svg viewBox="0 0 20 20" width="20" height="20" fill="none" aria-hidden="true">
				<path
					d="M10 3.5v12M5 10.75 10 15.75 15 10.75"
					stroke="currentColor"
					stroke-width="1.6"
					stroke-linecap="square"
				/>
			</svg>
		</button>
	</section>

	<section bind:this={previewStageEl} id="preview-stage" class="preview-stage" aria-label="Interactive preview">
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
				<img src="/brand/logo-dark.svg" alt="" width="28" height="28" aria-hidden="true" />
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
				<div class="perf-gauge" aria-hidden="true">
					<div class="gauge-bar">
						<span class="gauge-bar-fill" style="width: 4.4%"></span>
					</div>
					<div class="gauge-ticks">
						<span>0 ms</span>
						<span>500 ms</span>
					</div>
				</div>
			</div>

			<div class="perf-card">
				<div class="perf-label">RUNTIME</div>
				<div class="perf-value">1.9 ms · 0.0%</div>
				<div class="perf-detail">Median scroll frame · idle CPU in <code>--watch</code></div>
				<div class="perf-gauge" aria-hidden="true">
					<svg
						class="gauge-pulse-svg"
						viewBox="0 0 240 12"
						preserveAspectRatio="none"
						aria-hidden="true"
					>
						<polyline
							points="0,10 42,10 45,2 48,10 114,10 117,4 120,10 186,10 189,3 192,10 240,10"
							fill="none"
							vector-effect="non-scaling-stroke"
							class="gauge-pulse"
						/>
					</svg>
					<div class="gauge-ticks">
						<span>idle</span>
						<span>redraw on event</span>
					</div>
				</div>
			</div>

			<div class="perf-card">
				<div class="perf-label">MEMORY</div>
				<div class="perf-value">12 MB</div>
				<div class="perf-detail">Baseline RSS · lazy blobs &amp; grammars</div>
				<div class="perf-gauge" aria-hidden="true">
					<div class="gauge-bar">
						<span class="gauge-bar-fill" style="width: 6%"></span>
					</div>
					<div class="gauge-ticks">
						<span>0 MB</span>
						<span>200 MB</span>
					</div>
				</div>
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

	/* Pattern A: Clean Carbon left + localized elliptical spotlight on side-by-side Old|New & thread */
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

	.diff-field {
		position: absolute;
		inset: 0;
		-webkit-mask-image:
			linear-gradient(
				90deg,
				transparent 0%,
				transparent 39%,
				rgba(0, 0, 0, 0.34) 45%,
				rgba(0, 0, 0, 0.92) 50.5%,
				rgba(0, 0, 0, 1) 55%,
				rgba(0, 0, 0, 1) 86%,
				rgba(0, 0, 0, 0.42) 100%
			),
			radial-gradient(
				ellipse 50% 54% at 69% 51%,
				rgba(0, 0, 0, 1) 0%,
				rgba(0, 0, 0, 0.96) 38%,
				rgba(0, 0, 0, 0.48) 66%,
				rgba(0, 0, 0, 0.16) 84%,
				rgba(0, 0, 0, 0.02) 100%
			);
		-webkit-mask-composite: source-in;
		mask-image:
			linear-gradient(
				90deg,
				transparent 0%,
				transparent 39%,
				rgba(0, 0, 0, 0.34) 45%,
				rgba(0, 0, 0, 0.92) 50.5%,
				rgba(0, 0, 0, 1) 55%,
				rgba(0, 0, 0, 1) 86%,
				rgba(0, 0, 0, 0.42) 100%
			),
			radial-gradient(
				ellipse 50% 54% at 69% 51%,
				rgba(0, 0, 0, 1) 0%,
				rgba(0, 0, 0, 0.96) 38%,
				rgba(0, 0, 0, 0.48) 66%,
				rgba(0, 0, 0, 0.16) 84%,
				rgba(0, 0, 0, 0.02) 100%
			);
		mask-composite: intersect;
	}

	.beam-wash {
		position: absolute;
		inset: 0;
		mix-blend-mode: screen;
		background: linear-gradient(
			113deg,
			transparent 0%,
			transparent 42%,
			color-mix(in srgb, var(--accent-brand) 3%, transparent) 52%,
			color-mix(in srgb, var(--accent-brand) 1.6%, transparent) 64%,
			transparent 78%
		);
		-webkit-mask-image: radial-gradient(
			ellipse 34% 40% at 64% 52%,
			rgba(0, 0, 0, 1) 0%,
			rgba(0, 0, 0, 0.55) 55%,
			transparent 100%
		);
		mask-image: radial-gradient(
			ellipse 34% 40% at 64% 52%,
			rgba(0, 0, 0, 1) 0%,
			rgba(0, 0, 0, 0.55) 55%,
			transparent 100%
		);
	}

	.split-rows {
		position: absolute;
		top: 50%;
		left: 0;
		right: 0;
		transform: translateY(-50%);
		display: flex;
		flex-direction: column;
		font-family: var(--font-mono);
		font-size: 0.84rem;
		line-height: 1.9;
	}

	.split-row {
		flex-shrink: 0;
		display: grid;
		grid-template-columns: minmax(0, 50%) minmax(0, 1fr);
	}

	.split-row.is-file {
		margin-top: 0.34rem;
		background-image: linear-gradient(
			90deg,
			transparent 38%,
			color-mix(in srgb, var(--border-subtle) 70%, transparent) 54%,
			color-mix(in srgb, var(--border-subtle) 45%, transparent) 100%
		);
		background-size: 100% 1px;
		background-repeat: no-repeat;
		background-position: top;
	}

	.file-cell,
	.fold-cell {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 0.72rem;
		color: var(--line-number);
	}

	.file-cell {
		padding: 0.24rem 1.25rem 0.2rem 52px;
		letter-spacing: 0.04em;
	}

	.fold-cell {
		padding: 0.1rem 1.25rem 0.1rem 52px;
		font-style: italic;
	}

	.file-cell.is-old,
	.fold-cell.is-old {
		padding-left: max(35%, calc(100% - 260px));
		opacity: 0.55;
	}

	.diff-cell {
		min-width: 0;
		overflow: hidden;
	}

	.diff-cell.is-old {
		opacity: 0.68;
	}

	.diff-cell.is-line {
		position: relative;
		display: grid;
		grid-template-columns: 44px minmax(0, 1fr);
		align-items: baseline;
		white-space: pre;
		padding-left: 2px;
	}

	.diff-cell.is-old.is-line {
		padding-left: max(18%, calc(100% - 415px));
		padding-right: 1.5rem;
	}

	.diff-cell.is-new.is-active-hunk::before {
		content: "";
		position: absolute;
		top: 0;
		bottom: 0;
		left: 0;
		width: 2px;
	}

	.diff-cell.is-new.is-hunk-start::before {
		background: linear-gradient(
			180deg,
			color-mix(in srgb, var(--accent-brand) 20%, transparent) 0%,
			color-mix(in srgb, var(--accent-brand) 60%, transparent) 100%
		);
	}

	.diff-cell.is-new.is-hunk-mid::before {
		background: linear-gradient(
			180deg,
			color-mix(in srgb, var(--accent-brand) 60%, transparent) 0%,
			color-mix(in srgb, var(--accent-brand) 66%, transparent) 100%
		);
	}

	.diff-cell.is-add {
		background: linear-gradient(90deg, transparent 0px, var(--diff-added-bg) 48px);
	}

	.diff-cell.is-new.is-active-hunk.is-add {
		background: var(--diff-added-bg);
	}

	.diff-cell.is-del {
		background: linear-gradient(90deg, transparent 58%, var(--diff-deleted-bg) 96%);
	}

	.diff-cell.is-hatch {
		min-height: 1.9em;
		background: repeating-linear-gradient(
			-55deg,
			transparent 0 5px,
			color-mix(in srgb, var(--diff-empty-placeholder-fg) 58%, transparent) 5px 6px
		);
	}

	.cell-gutter {
		text-align: right;
		padding-right: 0.65rem;
		font-size: 0.74rem;
		color: var(--line-number);
	}

	.diff-cell.is-add .cell-gutter {
		color: var(--diff-added-gutter-fg);
	}

	.diff-cell.is-del .cell-gutter {
		color: var(--diff-deleted-gutter-fg);
	}

	.cell-src {
		padding-left: 0.75rem;
		overflow: hidden;
	}

	/* Inline quiet resolved annotations inside the New pane */
	.inline-resolved {
		display: flex;
		align-items: baseline;
		gap: 0.45rem;
		margin: 0.22rem 2rem 0.26rem 0;
		padding: 0.2rem 0.65rem 0.2rem 14px;
		max-width: 540px;
		border-left: 2px solid color-mix(in srgb, var(--added) 45%, transparent);
		background: linear-gradient(
			90deg,
			color-mix(in srgb, var(--surface-code) 46%, transparent) 0%,
			color-mix(in srgb, var(--surface-code) 18%, transparent) 80%,
			transparent 100%
		);
		font-family: var(--font-mono);
		font-size: 0.72rem;
		line-height: 1.45;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		opacity: 0.72;
	}

	.ir-check {
		color: var(--added);
		flex-shrink: 0;
	}

	.ir-sep {
		color: var(--line-number);
		flex-shrink: 0;
	}

	.ir-text {
		font-family: var(--font-mono);
		font-size: 0.72rem;
		color: var(--text-muted);
		overflow: hidden;
		text-overflow: ellipsis;
	}

	/* Faithful Lumiere inline thread: soft-tapering amber rail (hunk + thread) + sharp mono box */
	.inline-thread-row {
		position: relative;
		padding: 0.34rem 2rem 0.42rem 12px;
	}

	.inline-thread-row::before {
		content: "";
		position: absolute;
		top: 0;
		bottom: 0;
		left: 0;
		width: 2px;
		background: linear-gradient(
			180deg,
			color-mix(in srgb, var(--accent-brand) 66%, transparent) 0%,
			color-mix(in srgb, var(--accent-brand) 34%, transparent) 48%,
			color-mix(in srgb, var(--accent-brand) 8%, transparent) 100%
		);
	}

	.inline-thread {
		max-width: 530px;
		border: 1px solid color-mix(in srgb, var(--accent-brand) 42%, var(--border-subtle));
		border-radius: 0;
		background: var(--bg);
		font-family: var(--font-mono);
		white-space: normal;
	}

	.it-folded {
		padding: 0.34rem 0.76rem 0.24rem;
		font-size: 0.7rem;
		font-style: italic;
		color: var(--line-number);
		border-bottom: 1px solid color-mix(in srgb, var(--border-subtle) 65%, transparent);
	}

	.it-turn {
		padding: 0.44rem 0.76rem;
		display: flex;
		flex-direction: column;
		gap: 0.16rem;
	}

	.it-turn.is-reply {
		border-top: 1px solid color-mix(in srgb, var(--border-subtle) 75%, transparent);
	}

	.it-meta {
		display: flex;
		align-items: baseline;
		gap: 0.35rem;
		font-size: 0.72rem;
		line-height: 1.3;
		color: var(--line-number);
	}

	.it-sep {
		opacity: 0.6;
	}

	.it-author {
		font-weight: 600;
		color: var(--accent);
	}

	.it-author.is-agent {
		color: var(--added);
	}

	.it-turn p {
		margin: 0;
		font-size: 0.79rem;
		line-height: 1.5;
		color: var(--text-secondary);
	}

	.it-turn code {
		font-family: var(--font-mono);
		font-size: 1em;
		color: var(--inline-code-fg);
	}

	/* Foreground left column in pure quiet Carbon */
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
		max-width: 500px;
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
		color: var(--text-primary);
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

	.hero-cue {
		position: absolute;
		bottom: 1.4rem;
		left: 50%;
		transform: translate(-50%, 4px);
		z-index: 3;
		appearance: none;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 36px;
		height: 36px;
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--accent);
		opacity: 0;
		pointer-events: none;
		cursor: pointer;
		transition:
			opacity 240ms ease,
			transform 200ms ease,
			color 140ms ease;
	}

	.hero-cue.is-visible,
	.hero-cue:focus-visible {
		opacity: 0.82;
		transform: translate(-50%, 0);
		pointer-events: auto;
	}

	.hero-cue:hover {
		opacity: 1;
		transform: translate(-50%, 2px);
	}

	@media (hover: none) {
		.hero-cue {
			opacity: 0.65;
			transform: translate(-50%, 0);
			pointer-events: auto;
		}
	}

	/* Scroll stop 1: Viewport-sized Mini-TUI */
	.preview-stage {
		min-height: calc(100svh - var(--statusbar-height));
		max-width: 1280px;
		margin: 0 auto;
		padding: 1.25rem 1.5rem;
		display: flex;
		align-items: center;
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
		margin-top: auto;
		display: flex;
		flex-direction: column;
		gap: 0.42rem;
	}

	.gauge-bar {
		position: relative;
		width: 100%;
		height: 12px;
		display: flex;
		align-items: center;
	}

	.gauge-bar::before {
		content: "";
		position: absolute;
		inset-inline: 0;
		height: 1.5px;
		background: var(--border);
	}

	.gauge-bar-fill {
		position: relative;
		height: 6px;
		min-width: 10px;
		border-radius: 1.5px;
		background: var(--accent-brand);
	}

	.gauge-pulse-svg {
		width: 100%;
		height: 12px;
		display: block;
	}

	.gauge-pulse {
		stroke: var(--accent-brand);
		stroke-width: 1.5;
		stroke-linejoin: round;
	}

	.gauge-ticks {
		display: flex;
		justify-content: space-between;
		font-family: var(--font-mono);
		font-size: 0.66rem;
		line-height: 1;
		color: var(--line-number);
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
		.beam-wash {
			display: none;
		}

		.diff-field {
			opacity: 0.24;
			-webkit-mask-image: linear-gradient(
				180deg,
				transparent 0%,
				rgba(0, 0, 0, 1) 18%,
				rgba(0, 0, 0, 1) 82%,
				transparent 100%
			);
			mask-image: linear-gradient(
				180deg,
				transparent 0%,
				rgba(0, 0, 0, 1) 18%,
				rgba(0, 0, 0, 1) 82%,
				transparent 100%
			);
		}

		.split-row {
			grid-template-columns: minmax(0, 1fr);
		}

		.file-cell.is-old,
		.fold-cell.is-old,
		.diff-cell.is-old {
			display: none;
		}

		.diff-cell.is-new.is-active-hunk::before {
			display: none;
		}

		.inline-thread-row,
		.inline-resolved {
			display: none;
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
			padding: 0.75rem 0.75rem;
		}
	}
</style>
