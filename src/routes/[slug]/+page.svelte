<script lang="ts">
	import type { PageData } from "./$types";

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>{data.meta.title} — aryan20's blog</title>
</svelte:head>

<p><a href="/">← back</a></p>
<h1>{data.meta.title}</h1>
<p>{data.meta.summary}</p>
<hr>

<data.content />
