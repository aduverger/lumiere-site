<script lang="ts">
import DocPage from "#lib/components/DocPage.svelte";
import type { PageData } from "./$types";

interface Props {
	data: PageData;
}

const { data }: Props = $props();
</script>

<DocPage doc={data.doc} />
