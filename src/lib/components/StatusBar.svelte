<script lang="ts">
import Kbd from "./Kbd.svelte";

interface Props {
	currentPath: string;
	isDocsRoute: boolean;
	hasSidebar: boolean;
	hasItemNav: boolean;
	themeLabel: string;
	onToggleSidebar: () => void;
	onOpenSearch: () => void;
	onToggleTheme: () => void;
	onOpenHelp: () => void;
}

const {
	currentPath,
	isDocsRoute,
	hasSidebar,
	hasItemNav,
	themeLabel,
	onToggleSidebar,
	onOpenSearch,
	onToggleTheme,
	onOpenHelp,
}: Props = $props();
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
		{#if hasSidebar}
			<button
				type="button"
				class="hint"
				aria-label="Toggle file tree"
				onclick={onToggleSidebar}
			>
				<Kbd>Tab</Kbd>
				<span>files</span>
			</button>
		{/if}
		{#if hasItemNav}
			<span class="hint hint-static">
				<Kbd>[</Kbd><Kbd>]</Kbd>
				<span>pages</span>
			</span>
		{/if}
		<button type="button" class="hint" aria-label="Open search" onclick={onOpenSearch}>
			<Kbd>/</Kbd>
			<span>search</span>
		</button>
		<button
			type="button"
			class="hint"
			aria-label={`Theme: ${themeLabel}`}
			onclick={onToggleTheme}
		>
			<Kbd>t</Kbd>
			<span>{themeLabel.toLowerCase()}</span>
		</button>
		<button type="button" class="hint" aria-label="Show keyboard shortcuts" onclick={onOpenHelp}>
			<Kbd>?</Kbd>
			<span>keys</span>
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
		gap: 0.9rem;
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

	.hint-static {
		cursor: default;
	}

	.hint-static:hover {
		color: var(--text-muted);
	}

	@media (max-width: 900px) {
		.status-path {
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

		.hint span {
			display: none;
		}
	}
</style>
