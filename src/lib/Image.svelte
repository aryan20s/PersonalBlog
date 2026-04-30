<script lang="ts">
	let { src, alt }: { src: string; alt: string } = $props();
</script>

<figure>
	<img {src} {alt} />
	<figcaption>{alt}</figcaption>
</figure>

<style>
	figure {
		margin: 2em 0;
		text-align: center;
	}
	
	img {
		max-width: 100%;
		height: auto;
		display: inline-block;
	}
	
	figcaption {
		margin-top: 0.8em;
		color: #7a8f9a;
		font-style: italic;
		font-size: 0.9em;
	}
</style>
