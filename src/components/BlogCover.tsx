import type { Post } from '../blogData';
export default function BlogCover({ post }: { post: Post }) {
 if (post.cover.image) return <img className="blog-cover" src={post.cover.image} alt={post.cover.alt || post.title} width={post.cover.width} height={post.cover.height} loading="lazy" />;
 return <div className="blog-cover blog-cover-art" aria-hidden="true"><svg viewBox="0 0 640 360" fill="none">
 <path d="M0 90h640M0 180h640M0 270h640M160 0v360M320 0v360M480 0v360" stroke="currentColor" opacity=".07" />
 {post.cover.kind === 'code' ? <g stroke="currentColor" strokeWidth="3"><rect x="176" y="64" width="288" height="216" rx="14"/><path d="M176 104h288M214 84h4m12 0h4m12 0h4M268 148l-30 30 30 30m104-60 30 30-30 30m-35-74-24 88"/><path d="M240 248h100" opacity=".3"/></g> : <g stroke="currentColor" strokeWidth="3"><path d="M96 268h112c48 0 24-104 80-104h64c48 0 20-80 80-80h112"/><circle cx="96" cy="268" r="7" fill="currentColor"/><circle cx="320" cy="164" r="7" fill="currentColor"/><circle cx="544" cy="84" r="7" fill="currentColor"/><path d="m532 72 12 12-12 12"/><path d="M96 84h140M96 104h88" opacity=".3"/></g>}
 </svg><span>{post.cover.kind === 'code' ? 'Ideas in motion.' : 'A path of my own.'}</span></div>;
}
