<script lang="ts">
interface InstallMethod {
	readonly id: string;
	readonly label: string;
	readonly command: string;
}

const INSTALL_METHODS: readonly InstallMethod[] = [
	{
		id: "curl",
		label: "curl",
		command: "curl -fsSL https://lumiere.computer/install.sh | sh",
	},
	{
		id: "homebrew",
		label: "homebrew",
		command: "brew install aduverger/tap/lumiere",
	},
	{
		id: "cargo",
		label: "cargo",
		command: "cargo install lumiere-cli --locked",
	},
	{
		id: "mise",
		label: "mise",
		command: "mise use -g github:aduverger/lumiere",
	},
	{
		id: "nix",
		label: "nix",
		command: "nix profile install github:aduverger/lumiere",
	},
];

const uid = $props.id();
let activeIndex = $state(0);
let copied = $state(false);
let copyResetTimer: ReturnType<typeof setTimeout> | undefined;
let tabButtons = $state<Array<HTMLButtonElement | undefined>>([]);

const activeMethod = $derived(INSTALL_METHODS[activeIndex] ?? INSTALL_METHODS[0]);

function selectTab(index: number, focus = false): void {
	const wrapped = (index + INSTALL_METHODS.length) % INSTALL_METHODS.length;
	activeIndex = wrapped;
	copied = false;
	if (copyResetTimer !== undefined) {
		clearTimeout(copyResetTimer);
		copyResetTimer = undefined;
	}
	if (focus) {
		tabButtons[wrapped]?.focus();
	}
}

function handleTabKeydown(event: KeyboardEvent, index: number): void {
	if (event.key === "ArrowRight") {
		event.preventDefault();
		selectTab(index + 1, true);
	} else if (event.key === "ArrowLeft") {
		event.preventDefault();
		selectTab(index - 1, true);
	} else if (event.key === "Home") {
		event.preventDefault();
		selectTab(0, true);
	} else if (event.key === "End") {
		event.preventDefault();
		selectTab(INSTALL_METHODS.length - 1, true);
	}
}

async function copyCommand(): Promise<void> {
	const index = activeIndex;
	const method = activeMethod;
	if (!method) {
		return;
	}
	try {
		await navigator.clipboard.writeText(method.command);
	} catch {
		if (activeIndex === index) {
			copied = false;
		}
		return;
	}
	window.goatcounter?.count?.({
		path: `install-copy/${method.id}`,
		title: `Copy install (${method.label})`,
		event: true,
	});
	if (activeIndex !== index) {
		return;
	}
	copied = true;
	if (copyResetTimer !== undefined) {
		clearTimeout(copyResetTimer);
	}
	copyResetTimer = setTimeout(() => {
		copied = false;
		copyResetTimer = undefined;
	}, 1800);
}

$effect(() => {
	return () => {
		if (copyResetTimer !== undefined) {
			clearTimeout(copyResetTimer);
		}
	};
});
</script>

{#if activeMethod}
	<div class="install">
		<div class="header">
			<div class="tabbar" role="tablist" aria-label="Install method">
				{#each INSTALL_METHODS as method, index (method.id)}
					<button
						bind:this={tabButtons[index]}
						type="button"
						class="tab"
						role="tab"
						id={`${uid}-tab-${method.id}`}
						aria-selected={index === activeIndex}
						aria-controls={`${uid}-panel`}
						tabindex={index === activeIndex ? 0 : -1}
						onclick={() => selectTab(index)}
						onkeydown={(event) => handleTabKeydown(event, index)}
					>
						{method.label}
					</button>
				{/each}
			</div>

			<button
				type="button"
				class="copy"
				class:is-copied={copied}
				aria-label={copied ? "Copied install command" : "Copy install command"}
				title={copied ? "Copied" : "Copy install command"}
				onclick={() => {
					void copyCommand();
				}}
			>
				{#if copied}
					<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
						<path d="M3 8.5 6.5 12 13 4.5" />
					</svg>
				{:else}
					<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
						<rect x="5" y="5" width="9" height="9" rx="1.5" />
						<path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5" />
					</svg>
				{/if}
			</button>
		</div>

		<div
			id={`${uid}-panel`}
			class="body"
			role="tabpanel"
			aria-labelledby={`${uid}-tab-${activeMethod.id}`}
		>
			<span class="prompt" aria-hidden="true">$</span>
			<code class="cmd">{activeMethod.command}</code>
		</div>
	</div>
{/if}

<style>
	.install {
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-md);
		background: var(--surface-code);
		overflow: hidden;
	}

	.header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0 0.65rem 0 0.5rem;
		border-bottom: 1px solid var(--border-subtle);
		background: var(--surface-raised);
	}

	.tabbar {
		display: flex;
		gap: 0.25rem;
		min-width: 0;
		overflow-x: auto;
	}

	.tab {
		appearance: none;
		border: 0;
		border-bottom: 2px solid transparent;
		padding: 0.5rem 0.65rem;
		background: transparent;
		color: var(--text-muted);
		font-family: var(--font-mono);
		font-size: 0.74rem;
		font-weight: 500;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		cursor: pointer;
		white-space: nowrap;
	}

	.tab:hover {
		color: var(--text-primary);
	}

	.tab[aria-selected="true"] {
		color: var(--text-primary);
		border-bottom-color: var(--accent-brand);
	}

	.body {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		padding: 0.85rem 1rem;
	}

	.prompt {
		color: var(--accent);
		font-family: var(--font-mono);
		font-size: 0.88rem;
		user-select: none;
		flex-shrink: 0;
	}

	.cmd {
		flex: 1;
		min-width: 0;
		overflow-x: auto;
		white-space: nowrap;
		color: var(--text-primary);
		font-size: 0.86rem;
	}

	.copy {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 28px;
		height: 28px;
		flex-shrink: 0;
		border: 1px solid transparent;
		border-radius: var(--radius-sm);
		background: transparent;
		color: var(--text-muted);
		cursor: pointer;
	}

	.copy:hover {
		border-color: var(--border-subtle);
		background: var(--bg);
		color: var(--text-primary);
	}

	.copy.is-copied {
		border-color: var(--added);
		color: var(--added);
	}
</style>
