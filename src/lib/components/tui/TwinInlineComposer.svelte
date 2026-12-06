<script lang="ts">
interface Props {
	placeholder?: string;
	onSubmit: (body: string) => void;
	onCancel: () => void;
}

const { placeholder = "Write a review comment...", onSubmit, onCancel }: Props = $props();

let value = $state("");
let textareaEl = $state<HTMLTextAreaElement | undefined>(undefined);

$effect(() => {
	textareaEl?.focus({ preventScroll: true });
});

function handleKeydown(event: KeyboardEvent): void {
	if (event.key === "Escape" || (event.ctrlKey && event.key.toLowerCase() === "c")) {
		event.preventDefault();
		event.stopPropagation();
		onCancel();
		return;
	}
	if (event.key === "Enter" && !event.shiftKey && !event.ctrlKey && !event.metaKey) {
		event.preventDefault();
		event.stopPropagation();
		if (value.trim()) {
			onSubmit(value);
		} else {
			onCancel();
		}
	}
}
</script>

<div class="composer">
	<div class="composer-box">
		<textarea
			bind:this={textareaEl}
			bind:value
			rows="3"
			{placeholder}
			aria-label="Review comment"
			onkeydown={handleKeydown}
		></textarea>
	</div>
	<div class="composer-hint">
		<button
			type="button"
			class="hint-btn"
			onclick={() => {
				if (value.trim()) {
					onSubmit(value);
				} else {
					onCancel();
				}
			}}
		>
			<strong>Enter</strong> send
		</button>
		<span aria-hidden="true">·</span>
		<span><strong>Shift+Enter</strong> newline</span>
		<span aria-hidden="true">·</span>
		<button type="button" class="hint-btn" onclick={onCancel}>
			<strong>Esc</strong> cancel
		</button>
	</div>
</div>

<style>
	.composer {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
		font-family: var(--font-mono);
	}

	.composer-box {
		border: 1px solid var(--border-focused);
		background: var(--bg);
		padding: 0.4rem 0.6rem;
	}

	textarea {
		display: block;
		width: 100%;
		min-height: 3.9rem;
		max-height: 9rem;
		resize: none;
		border: 0;
		padding: 0;
		background: transparent;
		color: var(--text-primary);
		font-family: var(--font-mono);
		font-size: 0.74rem;
		line-height: 1.48;
		outline: none;
	}

	textarea::placeholder {
		color: var(--text-muted);
		font-style: italic;
	}

	.composer-hint {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: 0.4rem;
		font-size: 0.68rem;
		color: var(--text-muted);
	}

	.composer-hint strong {
		color: var(--text-secondary);
		font-weight: 500;
	}

	.hint-btn {
		appearance: none;
		border: 0;
		padding: 0;
		background: transparent;
		color: inherit;
		font: inherit;
		cursor: pointer;
	}

	.hint-btn:hover,
	.hint-btn:hover strong {
		color: var(--accent);
	}
</style>
