<script lang="ts">
import type { SidebarEntry } from "#lib/tui/state.svelte.ts";

interface Props {
	entries: readonly SidebarEntry[];
	fileCount: number;
	currentFileIndex: number;
	selectedIndex: number;
	focused: boolean;
	width: number;
	totalAdded: number;
	totalRemoved: number;
	onFocusPane: () => void;
	onSelectFile: (index: number) => void;
	onToggleDir: (dir: string) => void;
	onToggleViewed: (path: string) => void;
	onResizeWidth: (width: number) => void;
}

const {
	entries,
	fileCount,
	currentFileIndex,
	selectedIndex,
	focused,
	width,
	totalAdded,
	totalRemoved,
	onFocusPane,
	onSelectFile,
	onToggleDir,
	onToggleViewed,
	onResizeWidth,
}: Props = $props();

let isResizing = $state(false);
let cleanupResize: (() => void) | null = null;

$effect(() => () => {
	cleanupResize?.();
});

function startResize(event: PointerEvent): void {
	if (event.button !== 0) {
		return;
	}
	cleanupResize?.();
	event.preventDefault();
	event.stopPropagation();
	const startX = event.clientX;
	const startWidth = width;
	isResizing = true;

	const handleMove = (moveEvent: PointerEvent): void => {
		onResizeWidth(startWidth + (moveEvent.clientX - startX));
	};
	const stop = (): void => {
		isResizing = false;
		window.removeEventListener("pointermove", handleMove);
		window.removeEventListener("pointerup", stop);
		window.removeEventListener("pointercancel", stop);
		if (cleanupResize === stop) {
			cleanupResize = null;
		}
	};

	cleanupResize = stop;
	window.addEventListener("pointermove", handleMove);
	window.addEventListener("pointerup", stop);
	window.addEventListener("pointercancel", stop);
}
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<aside
	class="sidebar"
	class:is-focused={focused}
	class:is-resizing={isResizing}
	style={`--sidebar-width: ${width}px`}
	aria-label="Changed files"
	onmousedown={onFocusPane}
>
	<div class="pane-title">
		<span class="title-label" class:is-focused={focused}>[1] Files</span>
		<span class="title-muted">· {fileCount}</span>
		<span class="stat-add">+{totalAdded}</span>
		<span class="stat-del">-{totalRemoved}</span>
	</div>

	<div class="tree" role="list">
		{#each entries as entry, entryIndex (entry.kind === "dir" ? `dir:${entry.dir}` : entry.file.path)}
			{@const isSelected = entryIndex === selectedIndex}
			{#if entry.kind === "dir"}
				<button
					type="button"
					class="dir-row"
					class:is-selected={isSelected}
					class:is-focused-sel={isSelected && focused}
					class:is-viewed={entry.allViewed && !isSelected}
					tabindex="-1"
					onclick={() => onToggleDir(entry.dir)}
				>
					<span class="viewed-mark" class:is-viewed={entry.allViewed}>
						{entry.allViewed ? "✓" : " "}
					</span>
					<span class="dir-caret">{entry.collapsed ? "▶" : "▼"}</span>
					<span class="dir-name">{entry.dir}</span>
				</button>
			{:else}
				{@const isCurrent = entry.fileIndex === currentFileIndex}
				<div
					class="file-row"
					class:is-selected={isSelected}
					class:is-focused-sel={isSelected && focused}
					role="listitem"
				>
					<button
						type="button"
						class="viewed-btn"
						class:is-viewed={entry.viewed}
						tabindex="-1"
						aria-label={entry.viewed
							? `Mark ${entry.file.path} unviewed`
							: `Mark ${entry.file.path} viewed`}
						aria-pressed={entry.viewed}
						onclick={() => onToggleViewed(entry.file.path)}
					>
						{entry.viewed ? "✓" : " "}
					</button>
					<button
						type="button"
						class="file-btn"
						class:is-selected={isSelected}
						class:is-focused-sel={isSelected && focused}
						class:is-current={isCurrent && !isSelected}
						class:is-viewed={entry.viewed && !isSelected && !isCurrent}
						tabindex="-1"
						aria-current={isCurrent ? "true" : undefined}
						onclick={() => onSelectFile(entry.fileIndex)}
					>
						<span
							class="status"
							class:is-mod={entry.file.status === "M"}
							class:is-add={entry.file.status === "A"}
							class:is-del={entry.file.status === "D"}
						>
							{entry.file.status}
						</span>
						<span class="filename">{entry.file.name}</span>
					</button>
				</div>
			{/if}
		{/each}
	</div>

	<div
		class="resize-handle"
		role="separator"
		aria-orientation="vertical"
		aria-label="Resize file sidebar"
		onpointerdown={startResize}
	></div>
</aside>

<style>
	.sidebar {
		position: relative;
		width: var(--sidebar-width, 212px);
		flex-shrink: 0;
		display: flex;
		flex-direction: column;
		min-height: 0;
		border: 1px solid var(--border);
		border-right: 0;
		padding: 0.7rem 0 0.45rem;
		background: var(--bg);
		font-family: var(--font-mono);
		font-size: 0.75rem;
		line-height: 1.55;
		user-select: none;
	}

	.sidebar.is-focused {
		border-color: var(--border-focused);
	}

	.pane-title {
		position: absolute;
		top: -0.6rem;
		left: 0.55rem;
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0 0.3rem;
		background: var(--bg);
		font-size: 0.72rem;
		white-space: nowrap;
	}

	.title-label,
	.title-muted {
		color: var(--text-muted);
	}

	.title-label.is-focused {
		color: var(--accent);
	}

	.stat-add {
		color: var(--added);
	}

	.stat-del {
		color: var(--deleted);
	}

	.tree {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		display: flex;
		flex-direction: column;
		scrollbar-width: thin;
		scrollbar-color: var(--border) transparent;
	}

	.dir-row {
		appearance: none;
		border: 0;
		background: transparent;
		display: flex;
		align-items: center;
		gap: 0.32rem;
		width: 100%;
		padding: 0.1rem 0.55rem;
		color: var(--text-primary);
		font: inherit;
		text-align: left;
		cursor: pointer;
	}

	.dir-row:hover:not(.is-selected),
	.file-row:hover:not(.is-selected) {
		background: var(--surface-code);
	}

	.dir-row.is-selected,
	.file-row.is-selected {
		background: var(--selection-inactive-bg);
	}

	.dir-row.is-focused-sel,
	.file-row.is-focused-sel {
		background: var(--selection-bg);
		font-weight: 600;
	}

	.dir-row.is-viewed {
		color: var(--added);
	}

	.viewed-mark {
		width: 0.9rem;
		flex-shrink: 0;
		text-align: center;
		color: transparent;
	}

	.viewed-mark.is-viewed {
		color: var(--added);
	}

	.dir-caret {
		font-size: 0.62rem;
		color: var(--text-muted);
	}

	.file-row {
		display: flex;
		align-items: center;
		padding: 0 0.35rem 0 0.75rem;
	}

	.viewed-btn {
		appearance: none;
		border: 0;
		background: transparent;
		width: 1.15rem;
		height: 1.45rem;
		padding: 0;
		flex-shrink: 0;
		color: var(--line-number);
		font-family: var(--font-mono);
		font-size: 0.72rem;
		cursor: pointer;
	}

	.viewed-btn.is-viewed {
		color: var(--added);
	}

	.viewed-btn:hover {
		color: var(--accent);
	}

	.file-btn {
		appearance: none;
		border: 0;
		background: transparent;
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		gap: 0.42rem;
		padding: 0.1rem 0.25rem;
		color: var(--text-primary);
		font-family: var(--font-mono);
		font-size: 0.75rem;
		text-align: left;
		cursor: pointer;
	}

	.file-btn.is-focused-sel {
		color: var(--text-primary);
		font-weight: 600;
	}

	.file-btn.is-current {
		color: var(--accent);
	}

	.file-btn.is-viewed {
		color: var(--added);
	}

	.status {
		width: 0.85rem;
		flex-shrink: 0;
		font-weight: 600;
	}

	.status.is-mod {
		color: var(--modified);
	}

	.status.is-add {
		color: var(--added);
	}

	.status.is-del {
		color: var(--deleted);
	}

	.filename {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.resize-handle {
		position: absolute;
		top: 0;
		right: -3px;
		bottom: 0;
		width: 6px;
		cursor: col-resize;
		z-index: 3;
	}

	.sidebar.is-resizing .resize-handle,
	.resize-handle:hover {
		background: color-mix(in srgb, var(--accent) 35%, transparent);
	}

	@media (max-width: 820px) {
		.resize-handle {
			display: none;
		}
		.sidebar {
			width: 100%;
			max-height: 148px;
			border-right: 1px solid var(--border);
			border-bottom: 0;
			padding: 0.65rem 0.25rem 0.45rem;
		}

		.sidebar.is-focused {
			border-right-color: var(--border-focused);
		}
	}
</style>
