<script lang="ts">
import type { ActiveTuiBridge, DocSectionNav } from "#lib/shell/shell.svelte.ts";
import Kbd from "./Kbd.svelte";

interface Props {
	currentPath: string;
	isDocsRoute: boolean;
	activeTui?: ActiveTuiBridge | null;
	docSectionNav?: DocSectionNav | null;
	onScrollToDemo?: () => void;
	onToggleSidebar: () => void;
	onOpenSearch: () => void;
	onPrevPage?: () => void;
	onNextPage?: () => void;
}

const {
	currentPath,
	isDocsRoute,
	activeTui = null,
	docSectionNav = null,
	onScrollToDemo,
	onToggleSidebar,
	onOpenSearch,
	onPrevPage,
	onNextPage,
}: Props = $props();

const hasPageNav = $derived(Boolean(onPrevPage || onNextPage));

function layoutToggleLabel(tui: ActiveTuiBridge): string {
	if (tui.diffFullscreen !== "none") {
		return "Exit panel fullscreen";
	}
	if (tui.diffLayout === "unified") {
		return "Switch to split view";
	}
	return "Switch to unified view";
}
</script>

<footer class="statusbar" aria-label="Status bar">
	<div class="status-left">
		<a class="status-brand" href="/" aria-label="Lumiere home">
			<span class="dot" aria-hidden="true"></span>
			<span>lumiere</span>
		</a>
		<span class="sep" aria-hidden="true">·</span>
		<nav class="status-nav" aria-label="Primary">
			<a class="status-link" class:is-active={isDocsRoute} href="/docs/">Docs</a>
			<a
				class="status-link"
				href="https://github.com/aduverger/lumiere"
				rel="noreferrer"
				target="_blank"
			>
				GitHub
			</a>
		</nav>
		{#if isDocsRoute}
			<span class="status-path">
				<span class="sep" aria-hidden="true">·</span>
				<span>{currentPath}</span>
			</span>
		{/if}
	</div>

	<div class="status-right">
		{#if activeTui}
			<button
				type="button"
				class="hint"
				aria-label="Toggle TUI file tree"
				onclick={activeTui.toggleSidebar}
			>
				<Kbd>Tab</Kbd>
				<span>files</span>
			</button>

			<span class="hint-group tui-secondary" role="group" aria-label="Switch TUI pane">
				<span class="hint-keys">
					<button
						type="button"
						class="hint-key"
						class:is-active={activeTui.activePane === "files"}
						aria-label="Focus files pane"
						onclick={() => activeTui.focusPane("files")}
					>
						<Kbd>1</Kbd>
					</button>
					<button
						type="button"
						class="hint-key"
						class:is-active={activeTui.activePane === "diff"}
						aria-label="Focus diff pane"
						onclick={() => activeTui.focusPane("diff")}
					>
						<Kbd>2</Kbd>
					</button>
				</span>
				<span class="hint-label">pane</span>
			</span>

			<span class="hint-group tui-wide" aria-label="Arrow key navigation">
				<span class="hint-keys">
					<Kbd>↑</Kbd>
					<Kbd>↓</Kbd>
				</span>
				<span class="hint-label">nav</span>
			</span>

			<span class="hint-group" role="group" aria-label="Hunk navigation">
				<span class="hint-keys">
					<button
						type="button"
						class="hint-key"
						aria-label="Previous hunk"
						onclick={() => activeTui.stepFocus(-1)}
					>
						<Kbd>[</Kbd>
					</button>
					<button
						type="button"
						class="hint-key"
						aria-label="Next hunk"
						onclick={() => activeTui.stepFocus(1)}
					>
						<Kbd>]</Kbd>
					</button>
				</span>
				<span class="hint-label">hunks</span>
			</span>

			<button
				type="button"
				class="hint"
				aria-label={activeTui.viewMode === "hunks" ? "Show full file" : "Show hunks only"}
				onclick={activeTui.toggleViewMode}
			>
				<Kbd>z</Kbd>
				<span>{activeTui.viewMode === "hunks" ? "full" : "hunks"}</span>
			</button>

			<span class="hint-group tui-xl" role="group" aria-label="Diff panel view">
				<span class="hint-keys">
					<button
						type="button"
						class="hint-key"
						class:is-active={activeTui.diffFullscreen === "old"}
						aria-label="Show old panel only"
						onclick={activeTui.toggleFullscreenOld}
					>
						<Kbd>0</Kbd>
					</button>
					<button
						type="button"
						class="hint-key"
						class:is-active={activeTui.diffFullscreen === "new"}
						aria-label="Show new panel only"
						onclick={activeTui.toggleFullscreenNew}
					>
						<Kbd>-</Kbd>
					</button>
					<button
						type="button"
						class="hint-key"
						class:is-active={activeTui.diffFullscreen === "none" && activeTui.diffLayout === "unified"}
						aria-label={layoutToggleLabel(activeTui)}
						onclick={activeTui.toggleLayout}
					>
						<Kbd>=</Kbd>
					</button>
				</span>
				<span class="hint-label">view</span>
			</span>

			<button
				type="button"
				class="hint tui-secondary"
				aria-label="Add review comment"
				onclick={activeTui.openComment}
			>
				<Kbd>i</Kbd>
				<span>comment</span>
			</button>

			<button
				type="button"
				class="hint tui-secondary"
				aria-label="Open threads list"
				onclick={activeTui.openThreads}
			>
				<Kbd>I</Kbd>
				<span>threads</span>
			</button>
		{:else if isDocsRoute}
			<button
				type="button"
				class="hint"
				aria-label="Toggle file tree"
				onclick={onToggleSidebar}
			>
				<Kbd>Tab</Kbd>
				<span>files</span>
			</button>
			{#if docSectionNav}
				<span class="hint-group tui-secondary" role="group" aria-label="Section navigation">
					<span class="hint-keys">
						<button
							type="button"
							class="hint-key"
							aria-label="Previous section"
							disabled={!docSectionNav.canPrev}
							onclick={() => docSectionNav.step(-1)}
						>
							<Kbd>[</Kbd>
						</button>
						<button
							type="button"
							class="hint-key"
							aria-label="Next section"
							disabled={!docSectionNav.canNext}
							onclick={() => docSectionNav.step(1)}
						>
							<Kbd>]</Kbd>
						</button>
					</span>
					<span class="hint-label">sections</span>
				</span>
			{/if}
			{#if hasPageNav}
				<span class="hint-group" role="group" aria-label="Page navigation">
					<span class="hint-keys">
						<button
							type="button"
							class="hint-key"
							aria-label="Previous page"
							disabled={!onPrevPage}
							onclick={onPrevPage}
						>
							<Kbd>&#123;</Kbd>
						</button>
						<button
							type="button"
							class="hint-key"
							aria-label="Next page"
							disabled={!onNextPage}
							onclick={onNextPage}
						>
							<Kbd>&#125;</Kbd>
						</button>
					</span>
					<span class="hint-label">pages</span>
				</span>
			{/if}
		{:else if onScrollToDemo}
			<button
				type="button"
				class="hint is-demo"
				aria-label="Scroll to interactive TUI demo"
				onclick={(event) => {
					event.currentTarget.blur();
					onScrollToDemo();
				}}
			>
				<Kbd>↓</Kbd>
				<span>demo</span>
			</button>
		{/if}
		<button type="button" class="hint" aria-label="Open search" onclick={onOpenSearch}>
			<Kbd>/</Kbd>
			<span>search</span>
		</button>
	</div>
</footer>

<style>
	.statusbar {
		position: fixed;
		right: 0;
		bottom: 0;
		left: 0;
		z-index: 20;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		height: var(--statusbar-height);
		padding: 0 1.25rem;
		border-top: 1px solid var(--border-subtle);
		background: var(--surface-code);
		font-family: var(--font-mono);
		font-size: 0.74rem;
		color: var(--text-muted);
	}

	.status-left {
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		min-width: 0;
	}

	.status-brand {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		color: var(--text-primary);
		font-weight: 500;
		text-decoration: none;
		flex-shrink: 0;
	}

	.status-brand:hover {
		color: var(--accent);
		text-decoration: none;
	}

	.dot {
		width: 6px;
		height: 6px;
		background: var(--accent-brand);
		flex-shrink: 0;
	}

	.sep {
		color: var(--line-number);
		user-select: none;
	}

	.status-nav {
		display: inline-flex;
		align-items: center;
		gap: 0.75rem;
		flex-shrink: 0;
	}

	.status-link {
		color: var(--text-muted);
		text-decoration: none;
	}

	.status-link:hover,
	.status-link.is-active {
		color: var(--text-primary);
		text-decoration: none;
	}

	.status-link.is-active {
		color: var(--accent);
	}

	.status-path {
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		min-width: 0;
		color: var(--line-number);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.status-right {
		display: inline-flex;
		align-items: center;
		gap: 0.85rem;
		flex-shrink: 0;
	}

	.hint {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--text-muted);
		font: inherit;
		cursor: pointer;
	}

	.hint:hover {
		color: var(--text-primary);
	}

	.hint.is-demo {
		color: var(--text-secondary);
	}

	.hint.is-demo :global(.kbd) {
		border-color: var(--border-focused);
		color: var(--accent);
	}

	.hint-group {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		color: var(--text-muted);
	}

	.hint-keys {
		display: inline-flex;
		align-items: center;
		gap: 0.2rem;
	}

	.hint-key {
		display: inline-flex;
		align-items: center;
		padding: 0;
		border: 0;
		background: transparent;
		color: inherit;
		font: inherit;
		cursor: pointer;
	}

	.hint-key:disabled {
		opacity: 0.4;
		cursor: default;
	}

	.hint-key.is-active :global(.kbd) {
		border-color: var(--border-focused);
		color: var(--accent);
	}

	.hint-key:not(:disabled):hover :global(.kbd),
	.hint:hover :global(.kbd) {
		border-color: var(--border-focused);
		color: var(--text-primary);
	}

	@media (max-width: 1220px) {
		.tui-xl {
			display: none;
		}
	}

	@media (max-width: 1080px) {
		.tui-wide {
			display: none;
		}
	}

	@media (max-width: 900px) {
		.status-path,
		.tui-secondary {
			display: none;
		}
	}

	@media (max-width: 640px) {
		.statusbar {
			padding: 0 0.85rem;
		}

		.status-right {
			gap: 0.55rem;
		}

		.hint span,
		.hint-label {
			display: none;
		}
	}
</style>
