<script lang="ts">
import type { TwinFile } from "#lib/tui/fixtures.ts";

interface Props {
	files: readonly TwinFile[];
	currentFileIndex: number;
	viewedPaths: ReadonlySet<string>;
	totalAdded: number;
	totalRemoved: number;
	onSelectFile: (index: number) => void;
	onToggleViewed: (path: string) => void;
}

const {
	files,
	currentFileIndex,
	viewedPaths,
	totalAdded,
	totalRemoved,
	onSelectFile,
	onToggleViewed,
}: Props = $props();

interface DirGroup {
	readonly dir: string;
	readonly entries: readonly { readonly file: TwinFile; readonly index: number }[];
}

const groups = $derived.by<readonly DirGroup[]>(() => {
	const result: { dir: string; entries: { file: TwinFile; index: number }[] }[] = [];
	files.forEach((file, index) => {
		const existing = result.find((group) => group.dir === file.dir);
		if (existing) {
			existing.entries.push({ file, index });
		} else {
			result.push({ dir: file.dir, entries: [{ file, index }] });
		}
	});
	return result;
});
</script>

<aside class="sidebar" aria-label="Changed files">
	<div class="pane-title">
		<span class="title-label">[1] Files</span>
		<span class="title-muted">· {files.length}</span>
		<span class="stat-add">+{totalAdded}</span>
		<span class="stat-del">-{totalRemoved}</span>
	</div>

	<div class="tree" role="list">
		{#each groups as group (group.dir)}
			<div class="dir-row" aria-hidden="true">
				<span class="dir-caret">▼</span>
				<span class="dir-name">{group.dir}</span>
			</div>
			{#each group.entries as entry (entry.file.path)}
				{@const active = entry.index === currentFileIndex}
				{@const viewed = viewedPaths.has(entry.file.path)}
				<div class="file-row" class:is-active={active} role="listitem">
					<button
						type="button"
						class="viewed-btn"
						class:is-viewed={viewed}
						aria-label={viewed
							? `Mark ${entry.file.path} unviewed`
							: `Mark ${entry.file.path} viewed`}
						aria-pressed={viewed}
						onclick={() => onToggleViewed(entry.file.path)}
					>
						{viewed ? "✓" : " "}
					</button>
					<button
						type="button"
						class="file-btn"
						class:is-active={active}
						class:is-viewed={viewed && !active}
						aria-current={active ? "true" : undefined}
						onclick={() => onSelectFile(entry.index)}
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
			{/each}
		{/each}
	</div>
</aside>

<style>
	.sidebar {
		position: relative;
		width: 196px;
		flex-shrink: 0;
		border: 1px solid var(--border);
		border-right: 0;
		padding: 0.65rem 0 0.45rem;
		background: var(--bg);
		font-family: var(--font-mono);
		font-size: 0.74rem;
		line-height: 1.55;
		user-select: none;
	}

	.pane-title {
		position: absolute;
		top: -0.58rem;
		left: 0.5rem;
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

	.stat-add {
		color: var(--added);
	}

	.stat-del {
		color: var(--deleted);
	}

	.tree {
		display: flex;
		flex-direction: column;
	}

	.dir-row {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.08rem 0.55rem;
		color: var(--text-secondary);
	}

	.dir-caret {
		font-size: 0.62rem;
		color: var(--text-muted);
	}

	.file-row {
		display: flex;
		align-items: center;
		padding: 0 0.35rem 0 0.65rem;
	}

	.file-row.is-active {
		background: var(--selection-bg);
	}

	.file-row:not(.is-active):hover {
		background: var(--surface-code);
	}

	.viewed-btn {
		appearance: none;
		border: 0;
		background: transparent;
		width: 1.15rem;
		height: 1.4rem;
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
		gap: 0.4rem;
		padding: 0.1rem 0.25rem;
		color: var(--text-primary);
		font-family: var(--font-mono);
		font-size: 0.74rem;
		text-align: left;
		cursor: pointer;
	}

	.file-btn.is-active {
		color: var(--text-primary);
		font-weight: 500;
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

	@media (max-width: 820px) {
		.sidebar {
			width: 100%;
			border-right: 1px solid var(--border);
			border-bottom: 0;
			padding: 0.65rem 0.25rem 0.45rem;
		}
	}
</style>
