import records from './content/posts.json';
export type PostImage = { src: string; alt: string; caption?: string; width?: number; height?: number };
export type PostSection = { number?: string; emphasis?: string; imagePlacement?: 'before' | 'after'; heading?: string; paragraphs?: string[]; quote?: string; timeline?: { title: string; description?: string; date?: string }[]; images?: PostImage[] };
export type Post = { slug: string; title: string; category: string; description: string; status: 'draft' | 'coming-soon' | 'published'; date?: string; closingQuote?: string; cover: { kind?: 'path' | 'code'; image?: string; alt?: string; width?: number; height?: number }; sections: PostSection[] };
export const posts = records as Post[];
export const visiblePosts = posts.filter(post => post.status !== 'draft');
export function readingMinutes(post: Post) {
 const text = [post.title, post.description, post.closingQuote, ...post.sections.flatMap(section => [section.heading, ...(section.paragraphs || []), section.quote, ...(section.timeline || []).flatMap(item => [item.title, item.description]), ...(section.images || []).map(image => image.caption)]).filter(Boolean)].filter(Boolean).join(' ');
 return Math.max(1, Math.ceil(text.trim().split(/\s+/).filter(Boolean).length / 200));
}
