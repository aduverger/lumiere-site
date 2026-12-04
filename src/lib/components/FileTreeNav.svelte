<script lang="ts">
import type { DocNavSection } from "#lib/docs/nav.ts";
import Kbd from "./Kbd.svelte";

interface Props {
	sections: readonly DocNavSection[];
	currentPath: string;
	open: boolean;
	onToggle: () => void;
}

const { sections, currentPath, open, onToggle }: Props = $props();

const normalizedPath = $derived(
	currentPath.endsWith("/") && currentPath.length > 1 ? currentPath.slice(0, -1) : currentPath,
);
</script>

{#if open}
	<aside class="tree" aria-label="Documentation navigation">
		<div class="tree-header">
			<span class="tree-title">FILES</span>
			<button
				type="button"
				class="tree-toggle"
				aria-label="Hide file tree"
				onclick={onToggle}
			>
				<Kbd>Tab</Kbd>
			</button>
		</div>

		<nav class="tree-body">
			{#each sections as section (section.id)}
				<div class="group">
					<div class="group-title">{section.title}</div>
					<ul class="group-list">
						{#each section.items as item (item.href)}
							{@const active = item.href === normalizedPath}
							<li>
								{#if item.available}
									<a
										class="item"
										class:is-active={active}
										href={item.href}
										aria-current={active ? "page" : undefined}
									>
										<span class="marker" class:is-active={active} aria-hidden="true"></span>
										<span class="item-label">{item.title}</span>
									</a>
								{:else}
									<span class="item is-pending" aria-disabled="true">
										<span class="marker" aria-hidden="true"></span>
										<span class="item-label">{item.title}</span>
										<span class="badge">soon</span>
									</span>
								{/if}
							</li>
						{/each}
					</ul>
				</div>
			{/each}
		</nav>
	</aside>
{:else}
	<div class="collapsed-rail">
		<button
			type="button"
			class="rail-expand"
			aria-label="Show file tree"
			onclick={onToggle}
		>
			<span class="rail-label">FILES</span>
			<Kbd>Tab</Kbd>
		</button>
	</div>
{/if}

<style>
	.tree {
		position: sticky;
		top: var(--header-height);
		max-height: calc(100dvh - var(--header-height) - var(--statusbar-height));
		width: 268px;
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
		padding: 0.7rem 1rem;
		border-bottom: 1px solid var(--border-subtle);
		font-family: var(--font-mono);
		font-size: 0.72rem;
		letter-spacing: 0.08em;
		color: var(--text-muted);
	}

	.tree-toggle {
		appearance: none;
		border: 0;
		padding: 0;
		background: transparent;
		cursor: pointer;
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

	.item.is-pending {
		color: var(--text-muted);
		opacity: 0.68;
		cursor: default;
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

	.badge {
		font-family: var(--font-mono);
		font-size: 0.65rem;
		color: var(--line-number);
		border: 1px solid var(--border-subtle);
		border-radius: 3px;
		padding: 0.02rem 0.3rem;
	}

	.collapsed-rail {
		padding: 0.75rem 0.75rem 0;
		flex-shrink: 0;
	}

	.rail-expand {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		padding: 0.35rem 0.6rem;
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-sm);
		background: var(--surface-code);
		color: var(--text-muted);
		font-family: var(--font-mono);
		font-size: 0.72rem;
		letter-spacing: 0.06em;
		cursor: pointer;
	}

	.rail-expand:hover {
		border-color: var(--border-focused);
		color: var(--text-primary);
	}

	@media (max-width: 860px) {
		.tree {
			position: static;
			max-height: none;
			width: 100%;
			border-right: 0;
			border-bottom: 1px solid var(--border-subtle);
		}
	}
</style>
