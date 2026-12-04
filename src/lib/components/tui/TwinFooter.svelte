<script lang="ts">
interface Props {
	filename: string;
	viewed: boolean;
	added: number;
	removed: number;
	agentStatus: string;
	agentWorking: boolean;
	focusLabel: string;
	statusNotice: string | null;
}

const {
	filename,
	viewed,
	added,
	removed,
	agentStatus,
	agentWorking,
	focusLabel,
	statusNotice,
}: Props = $props();
</script>

<div class="tui-footer">
	<div class="left">
		<span class="branch-pill">main</span>
		<span class="filename">{filename}</span>
		{#if viewed}
			<span class="viewed" aria-label="Viewed">✓</span>
		{/if}
		<span class="stat-add">+{added}</span>
		<span class="stat-del">-{removed}</span>
		<span class="agent" class:is-working={agentWorking}>· {agentStatus}</span>
	</div>
	<div class="right">
		{#if statusNotice}
			<span class="notice">{statusNotice}</span>
		{:else}
			<span class="focus">{focusLabel}</span>
			<span class="help">? help</span>
		{/if}
	</div>
</div>

<style>
	.tui-footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.3rem 0.55rem 0.15rem;
		font-family: var(--font-mono);
		font-size: 0.72rem;
		color: var(--text-muted);
		overflow-x: auto;
		white-space: nowrap;
	}

	.left,
	.right {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
	}

	.branch-pill {
		padding: 0.05rem 0.4rem;
		background: var(--surface-raised);
		color: var(--text-secondary);
	}

	.filename {
		color: var(--text-secondary);
	}

	.viewed,
	.stat-add {
		color: var(--added);
	}

	.stat-del {
		color: var(--deleted);
	}

	.agent.is-working {
		color: var(--modified);
	}

	.notice {
		color: var(--accent);
	}

	.focus,
	.help {
		color: var(--text-muted);
	}
</style>
