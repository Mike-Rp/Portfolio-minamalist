import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { publicPages, allPages, getSeo, site } from '../src/seo/pages.mjs';
import { getPageImages } from '../src/seo/images.mjs';
import about from '../src/content/about.json' with { type: 'json' };
import { experience } from '../src/content/experience.ts';
import { skillGroups } from '../src/content/skills.ts';
import certificates from '../src/content/certifications.json' with { type: 'json' };
import posts from '../src/content/posts.json' with { type: 'json' };
import { linkGroups } from '../src/content/socialLinks.ts';
const esc = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const preview = process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production';
const shell = fs.readFileSync('dist/index.html','utf8').replace(/<!-- portfolio-seo:start -->[\s\S]*?<!-- portfolio-seo:end -->/g,'').replace(/<!-- portfolio-fallback:start -->[\s\S]*?<!-- portfolio-fallback:end -->/g,'').replace(/<title>[\s\S]*?<\/title>/,'').replace(/<meta name="description"[^>]*>/,'');
const links = [['/','Home'],['/about','More about me'],['/projects','All Projects'],['/projects#building-software','Building Software'],['/projects#creative-design','Creative Design'],['/experience','Experience'],['/stack','Stack & Skills'],['/certifications','Certifications'],['/blog','Blog'],['/links','Links'],['/contact','Contact']];
const nav = `<nav aria-label="Portfolio">${links.map(([href,label])=>`<a href="${href}">${esc(label)}</a>`).join(' · ')}</nav>`;
const paragraphs = items => (items||[]).map(text=>`<p>${esc(text)}</p>`).join('');
const list = items => `<ul>${items.map(text=>`<li>${esc(text)}</li>`).join('')}</ul>`;
function pageContent(page) {
 if (page.path==='/about') return about.biography.map(paragraph=>`<p>${paragraph.parts.map(part=>part.emphasis?`<strong>${esc(part.text)}</strong>`:esc(part.text)).join('')}</p>`).join('');
 if (page.path==='/blog') return `<ul>${posts.filter(post=>post.status!=='draft').map(post=>`<li><a href="/blog/${esc(post.slug)}">${esc(post.title)}</a> — ${esc(post.description)}${post.status!=='published'?' · Coming Soon':''}</li>`).join('')}</ul>`;
 if (page.post) return page.noindex?'<p>Coming Soon</p>':page.post.sections.map(section=>`${section.heading?`<h2>${esc(section.heading)}</h2>`:''}${paragraphs(section.paragraphs)}${section.quote?`<blockquote>${esc(section.quote)}</blockquote>`:''}${section.timeline?.length?list(section.timeline.map(item=>[item.date,item.title,item.description].filter(Boolean).join(' — '))):''}`).join('')+(page.post.closingQuote?`<blockquote>${esc(page.post.closingQuote)}</blockquote>`:'');
 if (page.project) { const p=page.project; const content=p.detailContent; if(p.id==='devug'||p.id==='huddle'||p.id==='internship-saver')return paragraphs(content?.overview||[])+(p.detailSections||[]).map(section=>`<h2>${esc(section.title)}</h2>${paragraphs(section.paragraphs)}${section.items?.length?list(section.items):''}`).join('')+`<h2>Features</h2><h3>Implemented</h3>${list(content?.features||[])}<h3>${esc(content?.featureLimitationsTitle||'Planned or partially implemented')}</h3>${list(content?.featureLimitations||[])}<h2>Project Milestones</h2>${list(content?.highlights||[])}<h2>Built With</h2>${content?.builtWithLabel?paragraphs([content.builtWithLabel]):''}${list((content?.builtWith||[]).map(tool=>tool.name))}<p><a href="${esc(p.projectUrl)}" target="_blank" rel="noopener noreferrer">Visit ${esc(p.name)}</a> · <a href="${esc(p.repositoryUrl)}" target="_blank" rel="noopener noreferrer">GitHub</a></p>`; return paragraphs(content?.overview || [p.about||p.description])+['features','highlights'].map(key=>content?.[key]?.length?`<h2>${key==='features'?'Features':'Highlights'}</h2>${list(content[key])}`:'').join('')+(p.detailSections||[]).map(section=>`<h2>${esc(section.title)}</h2>${paragraphs(section.paragraphs)}`).join('')+(p.journey?`<section><h2>${esc(p.journey.heading)}</h2><p>${esc(p.journey.subtitle)}</p>${p.journey.milestones.map(m=>`<h3>${esc(m.title)}</h3><p>${esc(m.organizer||m.status||'')}</p>${paragraphs(m.paragraphs)}`).join('')}</section>`:''); }
 if (page.path==='/'||page.path==='/projects') return ['software','creative'].map(category=>`<section id="${category==='software'?'building-software':'creative-design'}"><h2>${category==='software'?'Building Software':'Creative Design &amp; UI/UX'}</h2><ul>${publicPages.filter(p=>p.project&&p.kind===category).map(p=>`<li><a href="${p.path}">${esc(p.name)}</a> — ${esc(p.description)}</li>`).join('')}</ul></section>`).join('');
 if (page.path==='/experience') return experience.map(item=>`<section><h2>${esc(item.role)}</h2><p>${esc(item.organization)} · ${item.startYear}–${item.endYear}</p>${list(item.responsibilities)}</section>`).join('');
 if (page.path==='/stack') return skillGroups.map(group=>`<section><h2>${esc(group.category)}</h2><p>${group.skills.map(s=>esc(s.name)).join(', ')}</p></section>`).join('');
 if (page.path==='/certifications') return list(certificates.map(c=>(c.title||c.name)+(c.issuer?' — '+c.issuer:'')+(c.date?' · '+c.date:'')));
 if (page.path==='/contact') return `<p><a href="mailto:${esc(site.contactEmail)}">Email Mikhail Respicio</a></p>`;
 if (page.path==='/links') return linkGroups.filter(group=>group.items.length).map(group=>`<section><h2>${esc(group.title)}</h2><ul>${group.items.map(link=>`<li><a href="${esc(link.href)}"${link.href.startsWith('https://')?' target="_blank" rel="noopener noreferrer"':''}>${esc(link.label)}</a> — ${esc(link.detail)}</li>`).join('')}</ul></section>`).join('');
 return '';
}
function render(page) {
 const canonical=site.origin+page.path;
 const meta=(key,value,property=false)=>`<meta ${property?'property':'name'}="${key}" content="${esc(value)}">`;
 const tags=`<title>${esc(page.title)}</title>${meta('description',page.description)}${meta('robots',page.noindex||preview?'noindex,follow':'index,follow,max-image-preview:large')}${page.noindex?'':`<link rel="canonical" href="${esc(canonical)}">`}`+
 Object.entries({'og:title':page.openGraphTitle || page.title,'og:description':page.description,'og:type':page.post&&!page.noindex?'article':'website','og:url':canonical,'og:image':site.origin+page.image,...(page.imageDimensions?{'og:image:width':page.imageDimensions.width,'og:image:height':page.imageDimensions.height}:{}),'og:image:alt':page.name,'og:site_name':site.name,'og:locale':'en_PH'}).map(([k,v])=>meta(k,v,true)).join('')+
 Object.entries({'twitter:card':'summary_large_image','twitter:title':page.openGraphTitle || page.title,'twitter:description':page.description,'twitter:image':site.origin+page.image,'twitter:image:alt':page.name}).map(([k,v])=>meta(k,v)).join('')+`<script type="application/ld+json" id="portfolio-structured-data">${JSON.stringify(page.schema).replaceAll('<','\\u003c')}</script>`;
 const images=getPageImages(page);
 // A real initial HTML snapshot is replaced by React's existing createRoot render.
 // Keep images in ordinary HTML, rather than noscript-only or hidden SEO markup.
 const gallery=images.length?`<section aria-label="Photographs and project artwork">${images.map(item=>`<figure style="margin:24px 0"><img src="${esc(item.src)}" alt="${esc(item.alt)}" loading="lazy" style="display:block;max-width:100%;height:auto">${item.caption?`<figcaption>${esc(item.caption)}</figcaption>`:''}</figure>`).join('')}</section>`:'';
 const content=`<main data-portfolio-static style="max-width:800px;margin:40px auto;padding:20px;font-family:Figtree,system-ui,sans-serif">${nav}<h1>${esc(page.name)}</h1><p>${esc(page.description)}</p>${pageContent(page)}${gallery}<p>${esc(site.description)}</p></main>`;
 const verification=process.env.GOOGLE_SITE_VERIFICATION?meta('google-site-verification',process.env.GOOGLE_SITE_VERIFICATION):'';
 return shell.replace('</head>','<!-- portfolio-seo:start -->'+tags+verification+'<!-- portfolio-seo:end --></head>').replace('<div id="root"></div>','<div id="root">'+content+'</div>');
}
const titles=new Set();
for (const page of allPages) {
 const seo=getSeo(page.path);assert(!titles.has(seo.title),'Duplicate title');titles.add(seo.title);assert(seo.description);assert(fs.existsSync('public'+seo.image),`Missing sharing asset ${seo.image}`);
 for (const item of getPageImages(seo)) { assert(item.alt,`Missing alt ${item.src}`);assert(fs.existsSync('public'+item.src),`Missing image ${item.src}`); }
 const destination=page.path==='/'?'dist/index.html':path.join('dist',page.path,'index.html');fs.mkdirSync(path.dirname(destination),{recursive:true});fs.writeFileSync(destination,render(seo));
}
fs.writeFileSync('dist/404.html',render(getSeo('/404')));
const imageEntries=page=>getPageImages(page).map(item=>`<image:image><image:loc>${esc(site.origin+item.src)}</image:loc></image:image>`).join('');
fs.writeFileSync('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${publicPages.map(page=>`<url><loc>${site.origin}${esc(page.path)}</loc>${imageEntries(page)}</url>`).join('')}</urlset>`);
fs.writeFileSync('dist/robots.txt',`User-agent: *\n${preview?'Disallow: /':'Allow: /'}\nSitemap: ${site.origin}/sitemap.xml\n`);
console.log(`SEO generated: ${publicPages.length} indexable routes, ${new Set(publicPages.flatMap(p=>getPageImages(p).map(i=>i.src))).size} unique images, static HTML snapshots, metadata, JSON-LD and robots.`);
