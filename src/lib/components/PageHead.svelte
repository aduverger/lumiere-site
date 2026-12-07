<script lang="ts">
import { canonicalUrl } from "#lib/seo.ts";

interface Props {
	title: string;
	description: string;
	path: string;
	jsonLd?: string;
}

const { title, description, path, jsonLd }: Props = $props();
const url = $derived(canonicalUrl(path));
const jsonLdTag = $derived(
	jsonLd ? `<script type="application/ld+json">${jsonLd}</${"script"}>` : null,
);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={url} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={url} />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	{#if jsonLdTag}
		<!-- eslint-disable-next-line svelte/no-at-html-tags -->
		{@html jsonLdTag}
	{/if}
</svelte:head>
