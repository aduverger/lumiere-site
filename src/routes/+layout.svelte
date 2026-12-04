<script lang="ts">
import "@fontsource-variable/ibm-plex-sans";
import "#lib/styles/fonts.css";
import "#lib/styles/tokens.css";
import "#lib/styles/base.css";
import type { Snippet } from "svelte";
import AppShell from "#lib/components/AppShell.svelte";
import { goto } from "$app/navigation";
import { page } from "$app/state";
import type { LayoutData } from "./$types";

interface Props {
	data: LayoutData;
	children: Snippet;
}

const { data, children }: Props = $props();
</script>

<AppShell
	currentPath={page.url.pathname}
	searchEntries={data.searchIndex}
	onNavigate={(href) => {
		void goto(href);
	}}
>
	{@render children()}
</AppShell>
