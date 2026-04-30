export interface PostMeta {
	title: string;
	date: string;
	tag: string;
	summary: string;
	slug: string;
}

export async function getPosts(): Promise<PostMeta[]> {
	const modules = import.meta.glob<{
		metadata: Omit<PostMeta, 'slug'>;
	}>('/src/content/*.svelte', { eager: true });

	const posts: PostMeta[] = [];

	for (const [path, mod] of Object.entries(modules)) {
		const slug = path.split('/').pop()!.replace('.svelte', '');
		posts.push({ ...mod.metadata, slug });
	}

	posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

	return posts;
}
