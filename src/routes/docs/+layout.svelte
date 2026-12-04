<script lang="ts">
import type { Snippet } from "svelte";
import FileTreeNav from "#lib/components/FileTreeNav.svelte";
import { DOCS_NAV } from "#lib/docs/nav.ts";
import { shell } from "#lib/shell/shell.svelte.ts";
import { page } from "$app/state";

interface Props {
	children: Snippet;
}

const { children }: Props = $props();
</script>

<div class="docs-shell">
	<FileTreeNav
		sections={DOCS_NAV}
		currentPath={page.url.pathname}
		open={shell.sidebarOpen}
		onToggle={() => shell.toggleSidebar()}
	/>

	<main class="docs-content">
		<div class="docs-article">
			{@render children()}
		</div>
	</main>
</div>

<style>
	.docs-shell {
		flex: 1;
		display: flex;
		max-width: var(--max-content-width);
		width: 100%;
		margin: 0 auto;
	}

	.docs-content {
		flex: 1;
		min-width: 0;
		padding: 2.25rem 2.25rem 4rem;
	}

	.docs-article {
		max-width: 760px;
	}

	@media (max-width: 860px) {
		.docs-shell {
			flex-direction: column;
		}

		.docs-content {
			padding: 1.5rem 1rem 3.5rem;
		}
	}
</style>
