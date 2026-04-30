import type { PageLoad } from './$types';
import { getPosts } from '$lib/posts';

export const prerender = true;

export const load: PageLoad = async () => {
	const posts = await getPosts();
	return { posts };
};
