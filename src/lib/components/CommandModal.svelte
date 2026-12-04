<script lang="ts">
import { filterSearchEntries, type SearchEntry, type SearchResult } from "#lib/docs/nav.ts";
import type { ModalMode } from "#lib/shell/shell.svelte.ts";
import Kbd from "./Kbd.svelte";

interface Props {
	mode: ModalMode;
	searchEntries?: readonly SearchEntry[];
	onClose: () => void;
	onNavigate: (href: string) => void;
}

const { mode, searchEntries, onClose, onNavigate }: Props = $props();

let query = $state("");
let selectedIndex = $state(0);
let dialogEl = $state<HTMLDivElement | undefined>(undefined);
let closeButton = $state<HTMLButtonElement | undefined>(undefined);
let searchInput = $state<HTMLInputElement | undefined>(undefined);
let resultsListEl = $state<HTMLUListElement | undefined>(undefined);
let previousFocus: HTMLElement | null = null;
let shouldRestoreFocus = true;

const results = $derived(filterSearchEntries(query, searchEntries));
const activeOptionId = $derived(results.length > 0 ? `command-result-${selectedIndex}` : undefined);

const SHORTCUTS = [
	{ keys: ["/"], description: "Open quick jump & docs search" },
	{ keys: ["?"], description: "Show keyboard shortcuts" },
	{ keys: ["t"], description: "Toggle Carbon (dark) / Warm Paper (light)" },
	{ keys: ["Tab"], description: "Toggle file tree (docs & interactive TUI)" },
	{ keys: ["[", "]"], description: "Step hunks/threads in TUI or prev/next doc" },
	{ keys: ["z"], description: "Toggle hunks-only / full-file inside TUI" },
	{ keys: ["Esc"], description: "Close active modal" },
] as const;

$effect(() => {
	if (mode === "none") {
		if (shouldRestoreFocus && previousFocus?.isConnected) {
			previousFocus.focus();
		}
		previousFocus = null;
		shouldRestoreFocus = true;
		return;
	}

	if (previousFocus === null && document.activeElement instanceof HTMLElement) {
		previousFocus = document.activeElement;
	}
	shouldRestoreFocus = true;

	if (mode === "search") {
		query = "";
		selectedIndex = 0;
		queueMicrotask(() => {
			searchInput?.focus();
		});
	} else {
		queueMicrotask(() => {
			closeButton?.focus();
		});
	}
});

$effect(() => {
	if (selectedIndex >= results.length) {
		selectedIndex = Math.max(0, results.length - 1);
	}
});

$effect(() => {
	if (mode !== "search" || !resultsListEl || !activeOptionId) {
		return;
	}
	const activeEl = resultsListEl.querySelector<HTMLElement>(`#${CSS.escape(activeOptionId)}`);
	activeEl?.scrollIntoView({ block: "nearest" });
});

function selectEntry(entry: SearchResult): void {
	shouldRestoreFocus = false;
	onClose();
	onNavigate(entry.href);
}

function handleDialogKeydown(event: KeyboardEvent): void {
	if (event.key !== "Tab" || !dialogEl) {
		return;
	}
	const focusables = Array.from(
		dialogEl.querySelectorAll<HTMLElement>(
			'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
		),
	);
	const first = focusables[0];
	const last = focusables[focusables.length - 1];
	if (!first || !last) {
		return;
	}
	const active = document.activeElement;
	const onDialogRoot = active === dialogEl;
	if (event.shiftKey && (active === first || onDialogRoot)) {
		event.preventDefault();
		last.focus();
	} else if (!event.shiftKey && (active === last || onDialogRoot)) {
		event.preventDefault();
		first.focus();
	}
}

function handleSearchKeydown(event: KeyboardEvent): void {
	if (event.key === "ArrowDown") {
		event.preventDefault();
		if (results.length > 0) {
			selectedIndex = (selectedIndex + 1) % results.length;
		}
	} else if (event.key === "ArrowUp") {
		event.preventDefault();
		if (results.length > 0) {
			selectedIndex = (selectedIndex - 1 + results.length) % results.length;
		}
	} else if (event.key === "Enter") {
		const entry = results[selectedIndex];
		if (entry) {
			event.preventDefault();
			selectEntry(entry);
		}
	}
}
</script>

{#if mode !== "none"}
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class="backdrop"
		onmousedown={(event) => {
			if (event.target === event.currentTarget) {
				onClose();
			}
		}}
	>
		<div
			bind:this={dialogEl}
			class="dialog"
			role="dialog"
			aria-modal="true"
			tabindex="-1"
			aria-label={mode === "search" ? "Quick jump and search" : "Keyboard shortcuts"}
			onkeydown={handleDialogKeydown}
		>
			<div class="dialog-header">
				<span class="dialog-title">
					{mode === "search" ? "SEARCH / QUICK JUMP" : "KEYBINDINGS"}
				</span>
				<button
					bind:this={closeButton}
					type="button"
					class="close"
					aria-label="Close modal"
					onclick={onClose}
				>
					<Kbd>Esc</Kbd>
				</button>
			</div>

			{#if mode === "search"}
				<div class="search-row">
					<span class="search-prompt" aria-hidden="true">/</span>
					<input
						bind:this={searchInput}
						bind:value={query}
						class="search-input"
						type="search"
						role="combobox"
						aria-expanded={results.length > 0}
						aria-controls="command-search-results"
						aria-activedescendant={activeOptionId}
						placeholder="Search docs, headings, flags, or keybindings..."
						aria-label="Search documentation"
						oninput={() => {
							selectedIndex = 0;
						}}
						onkeydown={handleSearchKeydown}
					/>
				</div>

				{#if results.length === 0}
					<p class="empty" role="status">No matching pages for “{query}”.</p>
				{:else}
					<ul
						bind:this={resultsListEl}
						id="command-search-results"
						class="results"
						role="listbox"
						aria-label="Search results"
					>
						{#each results as entry, index (entry.href)}
							{@const selected = index === selectedIndex}
							<li role="none">
								<button
									id={`command-result-${index}`}
									type="button"
									role="option"
									aria-selected={selected}
									class="result"
									class:is-selected={selected}
									onmouseenter={() => {
										selectedIndex = index;
									}}
									onclick={() => selectEntry(entry)}
								>
									<span class="result-top">
										<span class="result-main">
											<span class="result-dot" class:is-selected={selected} aria-hidden="true"></span>
											<span class="result-title">{entry.title}</span>
										</span>
										<span class="result-meta">{entry.section} · {entry.subtitle}</span>
									</span>
									{#if entry.snippet}
										<span class="result-snippet">{entry.snippet}</span>
									{/if}
								</button>
							</li>
						{/each}
					</ul>
				{/if}
			{:else}
				<div class="shortcuts">
					{#each SHORTCUTS as item (item.description)}
						<div class="shortcut-row">
							<span class="shortcut-keys">
								{#each item.keys as key (key)}
									<Kbd>{key}</Kbd>
								{/each}
							</span>
							<span class="shortcut-desc">{item.description}</span>
						</div>
					{/each}
				</div>
			{/if}
		</div>
	</div>
{/if}

<style>
	.backdrop {
		position: fixed;
		inset: 0;
		z-index: 40;
		display: flex;
		align-items: flex-start;
		justify-content: center;
		padding: 12vh 1rem 2rem;
		background: rgba(0, 0, 0, 0.58);
	}

	.dialog {
		width: min(600px, 100%);
		border: 1px solid var(--border-focused);
		border-radius: var(--radius-md);
		background: var(--bg);
		overflow: hidden;
		box-shadow: 0 18px 48px rgba(0, 0, 0, 0.45);
	}

	.dialog-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.6rem 0.95rem;
		border-bottom: 1px solid var(--border-subtle);
		background: var(--surface-code);
		font-family: var(--font-mono);
		font-size: 0.72rem;
		letter-spacing: 0.08em;
		color: var(--text-muted);
	}

	.close {
		appearance: none;
		border: 0;
		padding: 0;
		background: transparent;
		cursor: pointer;
	}

	.search-row {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		padding: 0.7rem 0.95rem;
		border-bottom: 1px solid var(--border-subtle);
	}

	.search-prompt {
		color: var(--accent);
		font-family: var(--font-mono);
		font-weight: 600;
	}

	.search-input {
		flex: 1;
		border: 0;
		background: transparent;
		color: var(--text-primary);
		font-family: var(--font-mono);
		font-size: 0.9rem;
		outline: none;
	}

	.search-input::placeholder {
		color: var(--line-number);
	}

	.results {
		list-style: none;
		margin: 0;
		padding: 0.4rem;
		max-height: 360px;
		overflow-y: auto;
	}

	.result {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		width: 100%;
		padding: 0.55rem 0.65rem;
		border: 0;
		border-radius: var(--radius-sm);
		background: transparent;
		text-align: left;
		cursor: pointer;
	}

	.result.is-selected {
		background: var(--selection-bg);
	}

	.result-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		width: 100%;
	}

	.result-main {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		min-width: 0;
	}

	.result-dot {
		width: 6px;
		height: 6px;
		background: transparent;
		flex-shrink: 0;
	}

	.result-dot.is-selected {
		background: var(--accent-brand);
	}

	.result-title {
		color: var(--text-primary);
		font-size: 0.9rem;
		font-weight: 500;
	}

	.result-meta {
		font-family: var(--font-mono);
		font-size: 0.72rem;
		color: var(--text-muted);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.result-snippet {
		padding-left: 0.9rem;
		font-family: var(--font-mono);
		font-size: 0.74rem;
		color: var(--text-muted);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.empty {
		padding: 1.15rem 0.75rem;
		text-align: center;
		font-family: var(--font-mono);
		font-size: 0.82rem;
		color: var(--text-muted);
	}

	.shortcuts {
		padding: 0.75rem 1rem 0.95rem;
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
	}

	.shortcut-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.2rem 0;
	}

	.shortcut-keys {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
	}

	.shortcut-desc {
		color: var(--text-secondary);
		font-size: 0.86rem;
		text-align: right;
	}
</style>
