<script lang="ts">
import Kbd from "./Kbd.svelte";

interface Props {
	contextLabel: string;
	hasSidebar: boolean;
	hasItemNav: boolean;
	themeLabel: string;
	onToggleSidebar: () => void;
	onOpenSearch: () => void;
	onToggleTheme: () => void;
	onOpenHelp: () => void;
}

const {
	contextLabel,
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
		<span class="dot" aria-hidden="true"></span>
		<span class="context">{contextLabel}</span>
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
			<span>{themeLabel}</span>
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
		font-size: 0.72rem;
		color: var(--text-muted);
	}

	.status-left {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		min-width: 0;
	}

	.dot {
		width: 6px;
		height: 6px;
		background: var(--accent-brand);
		flex-shrink: 0;
	}

	.context {
		color: var(--text-secondary);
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

	.hint-static {
		cursor: default;
	}

	.hint-static:hover {
		color: var(--text-muted);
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
