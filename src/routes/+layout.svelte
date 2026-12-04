<script lang="ts">
import "@fontsource-variable/ibm-plex-sans";
import "#lib/styles/fonts.css";
import "#lib/styles/tokens.css";
import "#lib/styles/base.css";
import type { Snippet } from "svelte";
import AppShell from "#lib/components/AppShell.svelte";
import { goto } from "$app/navigation";
import { page } from "$app/state";

interface Props {
	children: Snippet;
}

const { children }: Props = $props();
</script>

<AppShell
	currentPath={page.url.pathname}
	onNavigate={(href) => {
		void goto(href);
	}}
>
	{@render children()}
</AppShell>
