<script lang="ts">
import type { TwinThread } from "#lib/tui/fixtures.ts";
import { extractCommentPreview, type ThreadsTab } from "#lib/tui/state.svelte.ts";

interface Props {
	threads: readonly TwinThread[];
	activeTab: ThreadsTab;
	openCount: number;
	unreadCount: number;
	resolvedCount: number;
	isUnread: (threadId: string) => boolean;
	selectedIndex: number;
	onSelectTab: (tab: ThreadsTab) => void;
	onSelect: (index: number) => void;
	onOpen: (threadId: string) => void;
	onJump: (threadId: string) => void;
	onToggleResolve: (threadId: string) => void;
	onToggleUnread: (threadId: string) => void;
	onDelete: (threadId: string) => void;
	onClose: () => void;
}

const {
	threads,
	activeTab,
	openCount,
	unreadCount,
	resolvedCount,
	isUnread,
	selectedIndex,
	onSelectTab,
	onSelect,
	onOpen,
	onJump,
	onToggleResolve,
	onToggleUnread,
	onDelete,
	onClose,
}: Props = $props();

const selectedThread = $derived(threads[selectedIndex] ?? null);

const tabs = $derived<readonly { readonly id: ThreadsTab; readonly label: string }[]>([
	{ id: "open", label: `Open (${openCount})` },
	{ id: "unread", label: `Unread (${unreadCount})` },
	{ id: "resolved", label: `Resolved (${resolvedCount})` },
]);

function openingQuestion(thread: TwinThread): string {
	return extractCommentPreview(thread.comments[0]);
}

function latestAuthor(thread: TwinThread): { readonly name: string; readonly isAgent: boolean } {
	const last = thread.comments[thread.comments.length - 1];
	return {
		name: last?.author ?? "you",
		isAgent: last?.role === "agent",
	};
}

function latestPreview(thread: TwinThread): string {
	return extractCommentPreview(thread.comments[thread.comments.length - 1]);
}

function shortLocation(thread: TwinThread): string {
	const stripped = thread.anchorLabel.replace(/\s+\[(?:new|old)\]$/, "");
	const slashIdx = stripped.lastIndexOf("/");
	return slashIdx >= 0 ? stripped.slice(slashIdx + 1) : stripped;
}

function lastTimestamp(thread: TwinThread): string {
	return thread.comments[thread.comments.length - 1]?.timestamp ?? "";
}

function messageCountLabel(thread: TwinThread): string {
	const count = thread.comments.length;
	return `${count} ${count === 1 ? "msg" : "msgs"}`;
}

function statusGlyph(resolved: boolean, unread: boolean): string {
	if (resolved) {
		return "✓";
	}
	return unread ? "●" : "○";
}
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class="modal-scrim"
	onmousedown={(event) => {
		if (event.target === event.currentTarget) {
			onClose();
		}
	}}
>
	<div class="modal-frame" role="dialog" aria-modal="false" aria-label="Threads">
		<div class="modal-title">Threads</div>

		<div class="tabs-bar" role="tablist" aria-label="Thread categories">
			{#each tabs as tab (tab.id)}
				<button
					type="button"
					class="tab-btn"
					class:is-active={activeTab === tab.id}
					role="tab"
					aria-selected={activeTab === tab.id}
					tabindex="-1"
					onclick={() => onSelectTab(tab.id)}
				>
					{tab.label}
				</button>
			{/each}
		</div>

		<div class="list-body" role="listbox" aria-label="Review threads">
			{#if threads.length === 0}
				<div class="empty">
					{#if activeTab === "unread"}
						No unread replies.
					{:else if activeTab === "resolved"}
						No resolved threads.
					{:else}
						No open threads.
					{/if}
				</div>
			{:else}
				{#each threads as thread, index (thread.id)}
					{@const isSelected = index === selectedIndex}
					{@const unread = !thread.resolved && isUnread(thread.id)}
					{@const author = latestAuthor(thread)}
					<button
						type="button"
						class="thread-card"
						class:is-selected={isSelected}
						role="option"
						aria-selected={isSelected}
						tabindex="-1"
						onmouseenter={() => onSelect(index)}
						onclick={() => onOpen(thread.id)}
					>
						<span class="sel-bar" aria-hidden="true">{isSelected ? "▌" : " "}</span>
						<span class="card-content">
							<span class="card-top">
								<span class="status-dot" class:is-unread={unread} class:is-resolved={thread.resolved} aria-hidden="true">
									{statusGlyph(thread.resolved, unread)}
								</span>
								<span class="question">{openingQuestion(thread)}</span>
								<span class="time">{lastTimestamp(thread)}</span>
							</span>
							<span class="card-meta">
								<span class="loc">{shortLocation(thread)}</span>
								<span class="meta-sep" aria-hidden="true">·</span>
								<span class="msg-count">{messageCountLabel(thread)}</span>
								<span class="meta-sep" aria-hidden="true">·</span>
								<span class="latest">
									<span class="author" class:is-agent={author.isAgent}>{author.name}:</span>
									{latestPreview(thread)}
								</span>
							</span>
						</span>
					</button>
				{/each}
			{/if}
		</div>

		<div class="modal-footer">
			<button
				type="button"
				class="foot-action"
				tabindex="-1"
				disabled={!selectedThread}
				onclick={() => {
					if (selectedThread) {
						onOpen(selectedThread.id);
					}
				}}
			>
				enter open
			</button>
			<span class="foot-sep" aria-hidden="true">│</span>
			<button
				type="button"
				class="foot-action"
				tabindex="-1"
				disabled={!selectedThread}
				onclick={() => {
					if (selectedThread) {
						onJump(selectedThread.id);
					}
				}}
			>
				g jump
			</button>
			<span class="foot-sep" aria-hidden="true">│</span>
			<button
				type="button"
				class="foot-action"
				tabindex="-1"
				disabled={!selectedThread || selectedThread.resolved}
				onclick={() => {
					if (selectedThread) {
						onToggleUnread(selectedThread.id);
					}
				}}
			>
				m {selectedThread && isUnread(selectedThread.id) ? "read" : "unread"}
			</button>
			<span class="foot-sep" aria-hidden="true">│</span>
			<button
				type="button"
				class="foot-action"
				tabindex="-1"
				disabled={!selectedThread}
				onclick={() => {
					if (selectedThread) {
						onToggleResolve(selectedThread.id);
					}
				}}
			>
				x {selectedThread?.resolved ? "reopen" : "resolve"}
			</button>
			<span class="foot-sep" aria-hidden="true">│</span>
			<button
				type="button"
				class="foot-action"
				tabindex="-1"
				disabled={!selectedThread}
				onclick={() => {
					if (selectedThread) {
						onDelete(selectedThread.id);
					}
				}}
			>
				d del
			</button>
			<span class="foot-sep" aria-hidden="true">│</span>
			<button type="button" class="foot-action" tabindex="-1" onclick={onClose}>esc close</button>
		</div>
	</div>
</div>

<style>
	.modal-scrim {
		position: absolute;
		inset: 0;
		z-index: 10;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 1.5rem;
		background: rgba(12, 15, 19, 0.78);
	}

	.modal-frame {
		position: relative;
		width: min(88%, 760px);
		max-height: 78%;
		min-height: 220px;
		display: flex;
		flex-direction: column;
		border: 1px solid var(--border-focused);
		border-radius: var(--radius-md);
		background: var(--bg);
		font-family: var(--font-mono);
		box-shadow: 0 18px 48px rgba(0, 0, 0, 0.5);
	}

	.modal-title {
		position: absolute;
		top: -0.62rem;
		left: 0.85rem;
		padding: 0 0.45rem;
		background: var(--bg);
		font-size: 0.73rem;
		font-weight: 600;
		color: var(--accent);
		white-space: nowrap;
	}

	.tabs-bar {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		gap: 0.9rem;
		padding: 0.75rem 0.95rem 0.45rem;
		border-bottom: 1px solid var(--border-subtle);
	}

	.tab-btn {
		appearance: none;
		border: 0;
		padding: 0.1rem 0;
		background: transparent;
		font-family: var(--font-mono);
		font-size: 0.74rem;
		color: var(--text-muted);
		cursor: pointer;
	}

	.tab-btn:hover {
		color: var(--text-secondary);
	}

	.tab-btn.is-active {
		color: var(--text-primary);
		font-weight: 600;
	}

	.list-body {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		padding: 0.55rem 0.5rem 0.5rem;
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.empty {
		padding: 1rem 0.85rem;
		color: var(--text-muted);
		font-size: 0.75rem;
	}

	.thread-card {
		appearance: none;
		border: 0;
		background: transparent;
		display: grid;
		grid-template-columns: 0.85rem minmax(0, 1fr);
		align-items: stretch;
		gap: 0.25rem;
		width: 100%;
		padding: 0.42rem 0.65rem 0.42rem 0.25rem;
		border-radius: var(--radius-sm);
		color: var(--text-secondary);
		font-family: var(--font-mono);
		font-size: 0.74rem;
		text-align: left;
		cursor: pointer;
	}

	.thread-card.is-selected {
		background: var(--selection-bg);
	}

	.sel-bar {
		color: var(--accent);
		line-height: 1.4;
	}

	.card-content {
		display: flex;
		flex-direction: column;
		gap: 0.18rem;
		min-width: 0;
	}

	.card-top {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		align-items: baseline;
		gap: 0.45rem;
	}

	.status-dot {
		color: var(--text-muted);
		font-size: 0.72rem;
	}

	.status-dot.is-unread {
		color: var(--accent);
	}

	.status-dot.is-resolved {
		color: var(--added);
	}

	.question {
		color: var(--text-primary);
		font-weight: 500;
		max-width: 56ch;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.time {
		color: var(--text-muted);
		font-variant-numeric: tabular-nums;
	}

	.card-meta {
		display: flex;
		align-items: baseline;
		gap: 0.35rem;
		min-width: 0;
		padding-left: 1.05rem;
		padding-right: min(16ch, 22%);
		color: var(--text-muted);
		font-size: 0.71rem;
	}

	.loc {
		color: var(--text-secondary);
		flex-shrink: 0;
		white-space: nowrap;
	}

	.msg-count {
		flex-shrink: 0;
		white-space: nowrap;
	}

	.meta-sep {
		color: var(--line-number);
		flex-shrink: 0;
	}

	.latest {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.author {
		color: var(--accent);
	}

	.author.is-agent {
		color: var(--added);
	}

	.modal-footer {
		flex-shrink: 0;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		padding: 0.3rem 0.85rem 0.55rem;
		font-size: 0.71rem;
		color: var(--text-muted);
	}

	.foot-sep {
		color: var(--border);
	}

	.foot-action {
		appearance: none;
		border: 0;
		padding: 0.1rem 0.2rem;
		background: transparent;
		color: var(--text-muted);
		font-family: var(--font-mono);
		font-size: 0.71rem;
		cursor: pointer;
	}

	.foot-action:not(:disabled):hover {
		color: var(--accent);
	}

	.foot-action:disabled {
		opacity: 0.4;
		cursor: default;
	}
</style>
