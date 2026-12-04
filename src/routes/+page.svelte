<script lang="ts">
import { LUMIERE_PALETTES } from "$lib/theme/palette";
import { theme } from "$lib/theme/theme.svelte";

const currentPalette = $derived(LUMIERE_PALETTES[theme.mode]);
const wordmarkSrc = $derived(
	theme.mode === "dark" ? "/brand/logo-wordmark-dark.svg" : "/brand/logo-wordmark-light.svg",
);

function handleKeydown(event: KeyboardEvent): void {
	if (event.metaKey || event.ctrlKey || event.altKey) {
		return;
	}
	const target = event.target;
	if (
		target instanceof HTMLInputElement ||
		target instanceof HTMLTextAreaElement ||
		(target instanceof HTMLElement && target.isContentEditable)
	) {
		return;
	}
	if (event.key === "t") {
		event.preventDefault();
		theme.toggle();
	}
}
</script>

<svelte:window onkeydown={handleKeydown} />

<svelte:head>
	<title>Lumiere — Review diffs in the terminal</title>
	<meta
		name="description"
		content="Review diffs in the terminal and discuss them live with your coding agent."
	/>
</svelte:head>

<main class="shell">
	<header class="topbar">
		<a class="brand" href="/" aria-label="Lumiere home">
			<img src={wordmarkSrc} alt="lumiere" height="24" />
		</a>
		<button class="theme-toggle" type="button" onclick={() => theme.toggle()}>
			<span class="dot" aria-hidden="true"></span>
			<span>{currentPalette.label}</span>
			<kbd>t</kbd>
		</button>
	</header>

	<section class="frame">
		<div class="frame-header">
			<span class="label">PHASE 01 / FOUNDATION</span>
			<span class="meta">{currentPalette.mode} · {currentPalette.ui.bg}</span>
		</div>
		<div class="frame-body">
			<h1>Review diffs in the terminal and discuss them live with your coding agent.</h1>
			<p class="subtitle">
				Design tokens, Ioskeley Mono + IBM Plex Sans typography, brand SVGs, and Svelte 5 static
				toolchain are wired and ready for Phase 2 primitives and the Mini Lumiere TUI twin.
			</p>
			<div class="swatches">
				<div class="swatch">
					<span class="chip" style:background={currentPalette.ui.bg}></span>
					<span class="swatch-name">Canvas</span>
					<code>{currentPalette.ui.bg}</code>
				</div>
				<div class="swatch">
					<span class="chip" style:background={currentPalette.ui.surfaceCode}></span>
					<span class="swatch-name">Code</span>
					<code>{currentPalette.ui.surfaceCode}</code>
				</div>
				<div class="swatch">
					<span class="chip" style:background={currentPalette.ui.textPrimary}></span>
					<span class="swatch-name">Ink</span>
					<code>{currentPalette.ui.textPrimary}</code>
				</div>
				<div class="swatch">
					<span class="chip" style:background={currentPalette.ui.accentBrand}></span>
					<span class="swatch-name">Amber</span>
					<code>{currentPalette.ui.accentBrand}</code>
				</div>
				<div class="swatch">
					<span class="chip" style:background={currentPalette.ui.added}></span>
					<span class="swatch-name">Added</span>
					<code>{currentPalette.ui.added}</code>
				</div>
				<div class="swatch">
					<span class="chip" style:background={currentPalette.ui.deleted}></span>
					<span class="swatch-name">Deleted</span>
					<code>{currentPalette.ui.deleted}</code>
				</div>
			</div>
		</div>
	</section>
</main>

<style>
	.shell {
		max-width: var(--max-content-width);
		margin: 0 auto;
		padding: 0 1.5rem 4rem;
	}

	.topbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: var(--header-height);
		border-bottom: 1px solid var(--border-subtle);
		margin-bottom: 3rem;
	}

	.brand {
		display: inline-flex;
		align-items: center;
	}

	.theme-toggle {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.35rem 0.65rem;
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-sm);
		background: var(--surface-code);
		color: var(--text-secondary);
		font-family: var(--font-mono);
		font-size: 0.8rem;
		cursor: pointer;
	}

	.theme-toggle:hover {
		border-color: var(--border-focused);
		color: var(--text-primary);
	}

	.dot {
		width: 7px;
		height: 7px;
		background: var(--accent-brand);
	}

	kbd {
		padding: 0.05rem 0.35rem;
		border: 1px solid var(--border);
		border-radius: 3px;
		color: var(--text-muted);
		font-size: 0.72rem;
	}

	.frame {
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-lg);
		overflow: hidden;
		background: var(--surface-code);
	}

	.frame-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.75rem 1.25rem;
		border-bottom: 1px solid var(--border-subtle);
		font-family: var(--font-mono);
		font-size: 0.75rem;
		letter-spacing: 0.06em;
		color: var(--text-muted);
	}

	.frame-body {
		padding: 2rem 1.5rem;
	}

	h1 {
		max-width: 26ch;
		font-size: clamp(1.75rem, 3vw, 2.5rem);
		font-weight: 600;
		line-height: 1.15;
		letter-spacing: -0.02em;
		margin-bottom: 1rem;
	}

	.subtitle {
		max-width: 62ch;
		color: var(--text-secondary);
		margin-bottom: 2rem;
	}

	.swatches {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
		gap: 0.75rem;
	}

	.swatch {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		padding: 0.75rem;
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-md);
		background: var(--bg);
	}

	.chip {
		height: 36px;
		border-radius: var(--radius-sm);
		border: 1px solid var(--border-subtle);
	}

	.swatch-name {
		font-size: 0.85rem;
		font-weight: 500;
	}

	.swatch code {
		font-size: 0.75rem;
		color: var(--text-muted);
	}
</style>
