import { visiblePosts, readingMinutes, type Post } from '../blogData';
import { pageBackDestination } from '../scroll/pageOrigin';
import BlogCover from './BlogCover';
import ScrollReveal from './ScrollReveal';
import './BlogPage.css';
import identity from '../seo/site.json';
const intro = 'A collection of milestones, personal experiences, lessons learned, and stories from my journey in design and technology.';
function Link({ href, navigate, children, className }: { href: string; navigate: (path: string) => void; children: React.ReactNode; className?: string }) {
 return <a href={href} className={className} onClick={event => { if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); navigate(href); }}>{children}</a>;
}
export default function BlogPage({ navigate, post }: { navigate: (path: string) => void; post?: Post }) {
 const back = pageBackDestination();
 const origin = post ? history.state?.pageOrigin : undefined;
 const backPath = post && !origin ? '/blog' : back.path;
 const backLabel = post && !origin ? 'All posts' : back.label;
 return <article className={`portfolio-page blog-page${post?.status === 'published' ? ' blog-published' : ''}`}>
 <header className="blog-header"><Link href={backPath} navigate={() => origin ? navigate('@page-back') : navigate(backPath)} className="blog-back"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M13 8H3m4-4L3 8l4 4"/></svg>{backLabel}</Link>
 {post && <span className="post-meta">{post.category}</span>}<h1 tabIndex={-1}>{post?.title || 'Blog'}</h1><p>{post?.description || intro}</p>
 {post && <div className="post-meta blog-author">{post.status === 'published' && <img src={identity.profileImage} alt="" width={36} height={36} />}<span>By Mikhail Respicio{post.date && <> · <time dateTime={post.date}>{new Date(post.date + 'T00:00:00').toLocaleDateString('en', { year: 'numeric', month: 'long', day: 'numeric' })}</time></>}{post.status === 'published' && <> · {readingMinutes(post)} min read</>}</span></div>}</header>
 {!post ? <div className="blog-posts">{visiblePosts.map((item, index) => <ScrollReveal key={item.slug}><Link className="post-row" href={`/blog/${item.slug}`} navigate={navigate}><div className="thumb"><BlogCover post={item}/></div><div className="post-body"><span className="post-meta">{String(index + 1).padStart(2, '0')} — {item.category}</span><span className="post-title">{item.title}</span><span className="post-sub">{item.description}</span><span className="post-meta">{item.status === 'published' ? `Read · ${readingMinutes(item)} min` : 'Coming Soon'}</span></div><svg className="post-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M6 18 18 6M6 6h12v12"/></svg></Link></ScrollReveal>)}</div>
 : <div className="blog-article">{post.cover.image ? <a href={post.cover.image} aria-label={`Enlarge ${post.cover.alt || post.title}`}><BlogCover post={post}/></a> : <BlogCover post={post}/>}
 {post.status !== 'published' ? <p className="blog-coming">Coming Soon</p> : <>{post.sections.map((section,index) => {
 const images = section.images?.length ? <div className="blog-gallery">{section.images.map(image => <figure key={image.src}><a href={image.src} aria-label={`Enlarge ${image.alt}`}><img src={image.src} alt={image.alt} width={image.width} height={image.height} loading="lazy" decoding="async"/></a>{image.caption && <figcaption>{image.caption}</figcaption>}</figure>)}</div> : null;
 return <ScrollReveal key={index}><section className="blog-section">{section.number && <span className="blog-chapter-number">{section.number}</span>}{section.heading && <h2>{section.heading}</h2>}{section.emphasis && <p className="blog-emphasis">{section.emphasis}</p>}{section.imagePlacement === 'before' && images}{section.paragraphs?.map((text,i)=><p key={i}>{text}</p>)}{section.quote && <blockquote>{section.quote}</blockquote>}{section.timeline?.length ? <ol className="blog-timeline">{section.timeline.map((item,i)=><li key={i}>{item.date && <span className="post-meta">{item.date}</span>}<h3>{item.title}</h3>{item.description && <p>{item.description}</p>}</li>)}</ol> : null}{section.imagePlacement !== 'before' && images}</section></ScrollReveal>;
 })}{post.closingQuote && <ScrollReveal><figure className="blog-closing-quote"><blockquote>“{post.closingQuote}”</blockquote><figcaption>— Mikhail Respicio</figcaption></figure></ScrollReveal>}</>}
 </div>}
 </article>;
}
