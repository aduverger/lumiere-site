<script lang="ts">
import { type DocNavSection, normalizeDocPath } from "#lib/docs/nav.ts";

interface Props {
	sections: readonly DocNavSection[];
	currentPath: string;
	open: boolean;
	onToggle: () => void;
}

const { sections, currentPath, open, onToggle }: Props = $props();

const normalizedPath = $derived(normalizeDocPath(currentPath));
</script>

{#if open}
	<aside class="tree" aria-label="Documentation navigation">
		<div class="tree-header">
			<a class="tree-brand" href="/" aria-label="Lumiere home">
				<img src="/brand/logo-wordmark-dark.svg" alt="lumiere" height="19" />
			</a>
			<button
				type="button"
				class="tree-toggle"
				aria-label="Hide file tree"
				title="Hide file tree (Tab)"
				onclick={onToggle}
			>
				<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
					<rect x="2" y="2.5" width="12" height="11" rx="1.5" />
					<path d="M6 2.5v11" />
					<path d="M11 6.5 9 8l2 1.5" />
				</svg>
			</button>
		</div>

		<nav class="tree-body">
			{#each sections as section (section.id)}
				<div class="group">
					<div class="group-title">{section.title}</div>
					<ul class="group-list">
						{#each section.items as item (item.href)}
							{@const active = normalizeDocPath(item.href) === normalizedPath}
							<li>
								<a
									class="item"
									class:is-active={active}
									href={item.href}
									aria-current={active ? "page" : undefined}
								>
									<span class="marker" class:is-active={active} aria-hidden="true"></span>
									<span class="item-label">{item.title}</span>
								</a>
							</li>
						{/each}
					</ul>
				</div>
			{/each}
		</nav>
	</aside>
{:else}
	<div class="collapsed-rail">
		<a class="rail-brand" href="/" aria-label="Lumiere home">
			<img src="/brand/logo-dark.svg" alt="lumiere" height="18" />
		</a>
		<button
			type="button"
			class="rail-expand"
			aria-label="Show file tree"
			title="Show file tree (Tab)"
			onclick={onToggle}
		>
			<img class="rail-mark" src="/brand/logo-dark.svg" alt="" height="18" aria-hidden="true" />
			<svg
				class="rail-icon"
				viewBox="0 0 16 16"
				width="16"
				height="16"
				fill="none"
				stroke="currentColor"
				stroke-width="1.4"
				stroke-linecap="round"
				stroke-linejoin="round"
				aria-hidden="true"
			>
				<rect x="2" y="2.5" width="12" height="11" rx="1.5" />
				<path d="M6 2.5v11" />
				<path d="M9.2 6.5 11.2 8l-2 1.5" />
			</svg>
		</button>
	</div>
{/if}

<style>
	.tree {
		position: sticky;
		top: 0;
		height: calc(100dvh - var(--statusbar-height));
		width: 256px;
		flex-shrink: 0;
		border-right: 1px solid var(--border-subtle);
		background: var(--bg);
		display: flex;
		flex-direction: column;
	}

	.tree-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.9rem 1rem;
		border-bottom: 1px solid var(--border-subtle);
	}

	.tree-brand {
		display: inline-flex;
		align-items: center;
	}

	.tree-toggle {
		appearance: none;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 28px;
		height: 28px;
		border: 1px solid transparent;
		border-radius: var(--radius-sm);
		padding: 0;
		background: transparent;
		color: var(--text-muted);
		opacity: 0;
		cursor: pointer;
		transition:
			opacity 140ms ease,
			border-color 140ms ease,
			background-color 140ms ease,
			color 140ms ease;
	}

	.tree:hover .tree-toggle,
	.tree:focus-within .tree-toggle {
		opacity: 1;
	}

	.tree-toggle:hover {
		border-color: var(--border-subtle);
		background: var(--surface-code);
		color: var(--text-primary);
	}

	.tree-body {
		padding: 0.85rem 0.65rem 2rem;
		overflow-y: auto;
	}

	.group {
		margin-bottom: 1.15rem;
	}

	.group-title {
		padding: 0.25rem 0.55rem 0.35rem;
		font-family: var(--font-mono);
		font-size: 0.7rem;
		letter-spacing: 0.07em;
		text-transform: uppercase;
		color: var(--line-number);
	}

	.group-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.item {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		padding: 0.4rem 0.55rem;
		border-radius: var(--radius-sm);
		color: var(--text-secondary);
		font-size: 0.86rem;
		line-height: 1.35;
		text-decoration: none;
	}

	a.item:hover {
		background: var(--surface-code);
		color: var(--text-primary);
		text-decoration: none;
	}

	.item.is-active {
		background: var(--selection-bg);
		color: var(--text-primary);
		font-weight: 500;
	}

	.marker {
		width: 6px;
		height: 6px;
		flex-shrink: 0;
		background: transparent;
	}

	.marker.is-active {
		background: var(--accent-brand);
	}

	.item-label {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.collapsed-rail {
		position: sticky;
		top: 0;
		height: calc(100dvh - var(--statusbar-height));
		width: 48px;
		flex-shrink: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
		padding: 0.9rem 0;
		border-right: 1px solid var(--border-subtle);
		background: var(--bg);
	}

	.rail-brand {
		display: none;
		align-items: center;
		justify-content: center;
		width: 30px;
		height: 30px;
	}

	.rail-expand {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 30px;
		height: 30px;
		padding: 0;
		border: 1px solid transparent;
		border-radius: var(--radius-sm);
		background: transparent;
		color: var(--text-muted);
		cursor: pointer;
		transition:
			border-color 140ms ease,
			background-color 140ms ease,
			color 140ms ease;
	}

	.rail-mark,
	.rail-icon {
		position: absolute;
		transition: opacity 140ms ease;
	}

	.rail-mark {
		opacity: 1;
	}

	.rail-icon {
		opacity: 0;
	}

	.rail-expand:hover,
	.rail-expand:focus-visible {
		border-color: var(--border-subtle);
		background: var(--surface-code);
		color: var(--text-primary);
	}

	.rail-expand:hover .rail-mark,
	.rail-expand:focus-visible .rail-mark {
		opacity: 0;
	}

	.rail-expand:hover .rail-icon,
	.rail-expand:focus-visible .rail-icon {
		opacity: 1;
	}

	@media (hover: none), (max-width: 860px) {
		.tree-toggle {
			opacity: 1;
		}

		.rail-brand {
			display: inline-flex;
		}

		.rail-mark {
			display: none;
		}

		.rail-icon {
			position: static;
			opacity: 1;
		}
	}

	@media (max-width: 860px) {
		.tree {
			position: static;
			height: auto;
			width: 100%;
			border-right: 0;
			border-bottom: 1px solid var(--border-subtle);
		}

		.collapsed-rail {
			position: static;
			height: auto;
			width: 100%;
			flex-direction: row;
			justify-content: space-between;
			padding: 0.6rem 1rem;
			border-right: 0;
			border-bottom: 1px solid var(--border-subtle);
		}
	}
</style>
