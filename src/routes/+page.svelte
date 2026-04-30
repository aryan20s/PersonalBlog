<script lang="ts">
	import type { PageData } from './$types';
	import { base } from '$app/paths';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>aryan20's blog</title>
</svelte:head>

<h1>aryan20's blog</h1>
<p>ramblings about things I found interesting</p>
<hr>

{#each data.posts as post (post.slug)}
	<div class="post">
		<h2><a href="{base}/{post.slug}">{post.title}</a></h2>
		<time>{post.date}</time> <span class="tag">‣ {post.tag}</span>
		<p>{post.summary}</p>
	</div>
{/each}
