import type { PageLoad } from './$types';
import { getPosts } from '$lib/posts';
import { error } from '@sveltejs/kit';

export const prerender = true;

export async function entries() {
	const posts = await getPosts();
	return posts.map((post) => ({ slug: post.slug }));
}

export const load: PageLoad = async ({ params }) => {
	try {
		const post = await import(`../../content/${params.slug}.svelte`);

		const posts = await getPosts();
		const meta = posts.find((p) => p.slug === params.slug);

		if (!meta) {
			throw error(404, 'Post not found');
		}

		return {
			content: post.default,
			meta
		};
	} catch (e: unknown) {
		if (e && typeof e === 'object' && 'status' in e) throw e;
		throw error(404, 'Post not found');
	}
};
