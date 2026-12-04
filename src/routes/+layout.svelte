<script lang="ts">
import "@fontsource-variable/ibm-plex-sans";
import "#lib/styles/fonts.css";
import "#lib/styles/tokens.css";
import "#lib/styles/base.css";
import { onMount, type Snippet } from "svelte";
import { theme } from "#lib/theme/theme.svelte.ts";

interface Props {
	children: Snippet;
}

const { children }: Props = $props();

onMount(() => {
	theme.syncFromDocument();
});
</script>

{@render children()}
