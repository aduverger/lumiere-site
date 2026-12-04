<script lang="ts">
import Kbd from "#lib/components/Kbd.svelte";
import { isEditableElement, isInteractiveElement } from "#lib/keyboard/shortcuts.ts";
import { TwinController } from "#lib/tui/state.svelte.ts";
import TwinDiffPane from "./TwinDiffPane.svelte";
import TwinFooter from "./TwinFooter.svelte";
import TwinSidebar from "./TwinSidebar.svelte";
import TwinThreadModal from "./TwinThreadModal.svelte";

interface Props {
	twin?: TwinController;
	agentDelayMs?: number;
}

const { twin = new TwinController(), agentDelayMs = 850 }: Props = $props();

let agentTimer: ReturnType<typeof setTimeout> | undefined;
let shellEl = $state<HTMLElement | undefined>(undefined);
let terminalEl = $state<HTMLDivElement | undefined>(undefined);
let previousModalFocus: HTMLElement | null = null;

function clearAgentTimer(): void {
	if (agentTimer !== undefined) {
		clearTimeout(agentTimer);
		agentTimer = undefined;
	}
}

function openThreadModal(threadId?: string): void {
	if (
		!twin.modalThread &&
		document.activeElement instanceof HTMLElement &&
		shellEl?.contains(document.activeElement)
	) {
		previousModalFocus = document.activeElement;
	}
	twin.openThreadModal(threadId);
}

function closeThreadModal(): void {
	twin.closeThreadModal();
	const returnTarget = previousModalFocus?.isConnected ? previousModalFocus : terminalEl;
	previousModalFocus = null;
	queueMicrotask(() => {
		returnTarget?.focus({ preventScroll: true });
	});
}

function triggerAgentPatch(): void {
	if (!twin.requestAgentPatch()) {
		return;
	}
	clearAgentTimer();
	if (agentDelayMs <= 0) {
		twin.completeAgentPatch();
		return;
	}
	agentTimer = setTimeout(() => {
		agentTimer = undefined;
		twin.completeAgentPatch();
	}, agentDelayMs);
}

function resetDemo(): void {
	clearAgentTimer();
	previousModalFocus = null;
	twin.reset();
}

function handleStageKeydown(event: KeyboardEvent): void {
	if (event.metaKey || event.ctrlKey || event.altKey) {
		return;
	}
	const editable = isEditableElement(event.target);
	const interactive = isInteractiveElement(event.target);

	if (twin.modalThread) {
		if (event.key === "Escape") {
			event.preventDefault();
			event.stopPropagation();
			closeThreadModal();
		} else if (editable) {
			return;
		} else if (event.key === "x") {
			event.preventDefault();
			twin.toggleResolveThread();
		} else if (
			(event.key === "i" || (event.key === "Enter" && !interactive)) &&
			twin.agentPhase === "idle"
		) {
			event.preventDefault();
			triggerAgentPatch();
		}
		return;
	}

	if (editable) {
		return;
	}

	switch (event.key) {
		case "Tab":
			if (!event.shiftKey && !interactive) {
				event.preventDefault();
				twin.toggleSidebar();
			}
			break;
		case "z":
			event.preventDefault();
			twin.toggleViewMode();
			break;
		case "[":
			event.preventDefault();
			twin.stepFocus(-1);
			break;
		case "]":
			event.preventDefault();
			twin.stepFocus(1);
			break;
		case "v":
			event.preventDefault();
			twin.toggleViewed();
			break;
		case "Enter":
			if (!interactive) {
				event.preventDefault();
				openThreadModal();
			}
			break;
	}
}

$effect(() => {
	return () => {
		clearAgentTimer();
	};
});
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<section
	bind:this={shellEl}
	class="twin-shell"
	aria-label="Interactive Lumiere terminal preview"
	onkeydown={handleStageKeydown}
>
	<div class="twin-bar">
		<div class="bar-left">
			<span class="bar-dot" aria-hidden="true"></span>
			<span class="bar-cmd">lumiere diff</span>
			<span class="bar-sep" aria-hidden="true">·</span>
			<span class="bar-repo">acme/checkout</span>
		</div>

		<div class="bar-controls">
			<button
				type="button"
				class="ctrl"
				class:is-active={twin.showSidebar}
				aria-pressed={twin.showSidebar}
				onclick={() => twin.toggleSidebar()}
			>
				<Kbd>Tab</Kbd>
				<span>Files</span>
			</button>
			<button
				type="button"
				class="ctrl"
				class:is-active={twin.viewMode === "full"}
				aria-pressed={twin.viewMode === "full"}
				onclick={() => twin.toggleViewMode()}
			>
				<Kbd>z</Kbd>
				<span>{twin.viewMode === "hunks" ? "Full file" : "Hunks only"}</span>
			</button>
			<button
				type="button"
				class="ctrl"
				aria-label="Previous hunk or thread"
				onclick={() => twin.stepFocus(-1)}
			>
				<Kbd>[</Kbd>
			</button>
			<button
				type="button"
				class="ctrl"
				aria-label="Next hunk or thread"
				onclick={() => twin.stepFocus(1)}
			>
				<Kbd>]</Kbd>
			</button>
			<button
				type="button"
				class="ctrl"
				onclick={() => openThreadModal()}
			>
				<Kbd>Enter</Kbd>
				<span>Thread</span>
			</button>
			{#if twin.agentPhase === "idle"}
				<button type="button" class="ctrl ctrl-accent" onclick={triggerAgentPatch}>
					<span>Ask pi to apply</span>
				</button>
			{:else if twin.agentPhase === "awaiting"}
				<span class="ctrl ctrl-busy" role="status">pi working...</span>
			{:else}
				<button type="button" class="ctrl" onclick={resetDemo}>
					<span>Reset demo</span>
				</button>
			{/if}
		</div>
	</div>

	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		bind:this={terminalEl}
		class="terminal"
		role="region"
		aria-label="Lumiere TUI canvas"
		tabindex="0"
	>
		<div class="workspace">
			{#if twin.showSidebar}
				<TwinSidebar
					files={twin.files}
					currentFileIndex={twin.currentFileIndex}
					viewedPaths={twin.viewedPaths}
					totalAdded={twin.totalAdded}
					totalRemoved={twin.totalRemoved}
					onSelectFile={(index) => twin.selectFile(index)}
					onToggleViewed={(path) => twin.toggleViewed(path)}
				/>
			{/if}

			{#if twin.currentFile}
				<TwinDiffPane
					file={twin.currentFile}
					rows={twin.visibleRows}
					threads={twin.currentFileThreads}
					focusedHunkIndex={twin.focusedHunkIndex}
					focusedThreadId={twin.focusedThreadId}
					onToggleViewMode={() => twin.toggleViewMode()}
					onOpenThreadModal={(threadId) => openThreadModal(threadId)}
				/>
			{/if}
		</div>

		{#if twin.currentFile}
			<TwinFooter
				filename={twin.currentFile.path}
				viewed={twin.isFileViewed(twin.currentFile.path)}
				added={twin.currentFileStats.added}
				removed={twin.currentFileStats.removed}
				agentStatus={twin.agentStatusLabel}
				agentWorking={twin.agentPhase === "awaiting"}
				focusLabel={twin.footerFocusLabel}
				statusNotice={twin.statusNotice}
			/>
		{/if}

		{#if twin.modalThread}
			<TwinThreadModal
				thread={twin.modalThread}
				isPatched={twin.isPatched}
				agentPhase={twin.agentPhase}
				onClose={closeThreadModal}
				onToggleResolve={() => twin.toggleResolveThread()}
				onTriggerAgentPatch={triggerAgentPatch}
			/>
		{/if}
	</div>
</section>

<style>
	.twin-shell {
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background: var(--bg);
		overflow: hidden;
		box-shadow: 0 22px 60px rgba(0, 0, 0, 0.28);
	}

	.twin-bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.65rem 1rem;
		padding: 0.55rem 0.9rem;
		border-bottom: 1px solid var(--border-subtle);
		background: var(--surface-code);
		font-family: var(--font-mono);
		font-size: 0.74rem;
	}

	.bar-left {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
	}

	.bar-dot {
		width: 7px;
		height: 7px;
		background: var(--accent-brand);
	}

	.bar-cmd {
		color: var(--text-primary);
		font-weight: 500;
	}

	.bar-sep,
	.bar-repo {
		color: var(--text-muted);
	}

	.bar-controls {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.35rem;
	}

	.ctrl {
		appearance: none;
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.22rem 0.5rem;
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-sm);
		background: var(--bg);
		color: var(--text-secondary);
		font-family: var(--font-mono);
		font-size: 0.72rem;
		cursor: pointer;
	}

	.ctrl:hover,
	.ctrl.is-active {
		border-color: var(--border-focused);
		color: var(--text-primary);
	}

	.ctrl-accent {
		border-color: var(--border-focused);
		background: var(--selection-bg);
		color: var(--accent);
		font-weight: 500;
	}

	.ctrl-accent:hover {
		border-color: var(--accent-brand);
		color: var(--text-primary);
	}

	.ctrl-busy {
		border-color: var(--border-focused);
		color: var(--modified);
		cursor: default;
	}

	.terminal {
		position: relative;
		padding: 0.95rem 0.7rem 0.4rem;
		background: var(--bg);
		outline: none;
	}

	.terminal:focus-visible {
		box-shadow: inset 0 0 0 1px var(--accent-brand);
	}

	.workspace {
		display: flex;
		align-items: stretch;
	}

	@media (max-width: 820px) {
		.terminal {
			padding: 0.85rem 0.45rem 0.35rem;
		}

		.workspace {
			flex-direction: column;
		}
	}
</style>
