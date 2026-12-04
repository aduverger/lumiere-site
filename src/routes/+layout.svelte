<script lang="ts">
import "@fontsource-variable/ibm-plex-sans";
import "$lib/styles/fonts.css";
import "$lib/styles/tokens.css";
import "$lib/styles/base.css";
import type { Snippet } from "svelte";

interface Props {
	children: Snippet;
}

const { children }: Props = $props();
</script>

{@render children()}
