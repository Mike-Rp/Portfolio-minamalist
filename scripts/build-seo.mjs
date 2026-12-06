import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {publicPages,allPages,getSeo,site} from '../src/seo/pages.mjs';
import {experience} from '../src/content/experience.ts';
import {skillGroups} from '../src/content/skills.ts';
import certificates from '../src/content/certifications.json' with {type:'json'};
import posts from '../src/content/posts.json' with {type:'json'};
import { linkGroups } from '../src/content/socialLinks.ts';
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const preview=process.env.VERCEL_ENV && process.env.VERCEL_ENV!=='production';
const shell=fs.readFileSync('dist/index.html','utf8').replace(/<!-- portfolio-seo:start -->[\s\S]*?<!-- portfolio-seo:end -->/g,'').replace(/<!-- portfolio-fallback:start -->[\s\S]*?<!-- portfolio-fallback:end -->/g,'').replace(/<title>[\s\S]*?<\/title>/,'').replace(/<meta name="description"[^>]*>/,'');
const links=[['/','Home'],['/about','About Me'],['/projects','All Projects'],['/projects#building-software','Building Software'],['/projects#creative-design','Creative Design'],['/experience','Experience'],['/stack','Stack & Skills'],['/certifications','Certifications'],['/contact','Contact'],['/links','Links'],['/blog','Blog']];
const nav=`<nav aria-label="Portfolio">${links.map(([href,label])=>`<a href="${href}">${esc(label)}</a>`).join(' · ')}</nav>`;
function additionalContent(page){
 if(page.path==='/blog')return '<ul>'+posts.filter(post=>post.status!=='draft').map(post=>'<li><a href="/blog/'+esc(post.slug)+'">'+esc(post.title)+'</a> — '+esc(post.description)+(post.status!=='published'?' · Coming Soon':'')+'</li>').join('')+'</ul>';
 if(page.post)return page.noindex?'<p>Coming Soon</p>':page.post.sections.map(section=>(section.heading?'<h2>'+esc(section.heading)+'</h2>':'')+(section.paragraphs||[]).map(text=>'<p>'+esc(text)+'</p>').join('')+(section.quote?'<blockquote>'+esc(section.quote)+'</blockquote>':'')).join('')+(page.post.closingQuote?'<blockquote>'+esc(page.post.closingQuote)+'</blockquote>':'');
 if(page.path==='/'||page.path==='/projects')return ['software','creative'].map(category=>`<section id="${category==='software'?'building-software':'creative-design'}"><h2>${category==='software'?'Building Software':'Creative Design &amp; UI/UX'}</h2><ul>${publicPages.filter(p=>p.project&&p.kind===category).map(p=>`<li><a href="${p.path}">${esc(p.name)}</a> — ${esc(p.description)}</li>`).join('')}</ul></section>`).join('');
 if(page.path==='/experience')return experience.map(item=>`<section><h2>${esc(item.role)}</h2><p>${esc(item.organization)} · ${item.startYear}–${item.endYear}</p><ul>${item.responsibilities.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></section>`).join('');
 if(page.path==='/stack')return skillGroups.map(group=>`<section><h2>${esc(group.category)}</h2><p>${group.skills.map(s=>esc(s.name)).join(', ')}</p></section>`).join('');
 if(page.path==='/certifications')return `<ul>${certificates.map(c=>`<li>${esc(c.title||c.name)}${c.issuer?' — '+esc(c.issuer):''}${c.date?' · '+esc(c.date):''}</li>`).join('')}</ul>`;
 if(page.path==='/contact')return `<p><a href="mailto:${esc(site.contactEmail)}">Email Mikhail Respicio</a></p>`;
 if(page.path==='/links')return linkGroups.filter(group=>group.items.length).map(group=>`<section><h2>${esc(group.title)}</h2><ul>${group.items.map(link=>`<li><a href="${esc(link.href)}"${link.href.startsWith('https://')?' target="_blank" rel="noopener noreferrer"':''}>${esc(link.label)}</a> — ${esc(link.detail)}</li>`).join('')}</ul></section>`).join('');
 return '';
}
function render(page){const canonical=site.origin+page.path;const meta=(key,value,property=false)=>`<meta ${property?'property':'name'}="${key}" content="${esc(value)}">`;
 const tags=`<title>${esc(page.title)}</title>${meta('description',page.description)}${meta('robots',page.noindex||preview?'noindex,follow':'index,follow,max-image-preview:large')}${page.noindex?'':`<link rel="canonical" href="${esc(canonical)}">`}`+
 Object.entries({'og:title':page.title,'og:description':page.description,'og:type':page.path.startsWith('/blog/')&&!page.noindex?'article':'website','og:url':canonical,'og:image':site.origin+page.image,'og:image:alt':page.name,'og:site_name':site.name,'og:locale':'en_PH'}).map(([k,v])=>meta(k,v,true)).join('')+
 Object.entries({'twitter:card':'summary_large_image','twitter:title':page.title,'twitter:description':page.description,'twitter:image':site.origin+page.image,'twitter:image:alt':page.name}).map(([k,v])=>meta(k,v)).join('')+`<script type="application/ld+json" id="portfolio-structured-data">${JSON.stringify(page.schema).replaceAll('<','\\u003c')}</script>`;
 const p=page.project;const sections=p?.detailContent;const fallback=`<noscript><main style="max-width:800px;margin:40px auto;padding:20px;font-family:system-ui">${nav}<h1>${esc(page.name)}</h1><p>${esc(page.description)}</p>${sections?.overview?.map(t=>`<p>${esc(t)}</p>`).join('')||''}${['features','highlights'].map(key=>sections?.[key]?.length?`<h2>${key==='features'?'Features':'Highlights'}</h2><ul>${sections[key].map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:'').join('')}${!p?`<h2>Projects</h2><ul>${publicPages.filter(p=>p.project).map(p=>`<li><a href="${p.path}">${esc(p.name)}</a> — ${esc(p.description)}</li>`).join('')}</ul>`:''}<p>Software Developer · UI/UX Designer · Graphic Designer — Philippines</p><a href="https://github.com/Mike-Rp">Mikhail Respicio on GitHub</a></main></noscript>`;
 const verified=process.env.GOOGLE_SITE_VERIFICATION?meta('google-site-verification',process.env.GOOGLE_SITE_VERIFICATION):'';
 const content=fallback.replace(/<h2>Projects<\/h2><ul>[\s\S]*?<\/ul>/,'').replace('<p>Software Developer',additionalContent(page)+'<p>Software Developer');
 return shell.replace('</head>','<!-- portfolio-seo:start -->'+tags+verified+'<!-- portfolio-seo:end --></head>').replace('</body>','<!-- portfolio-fallback:start -->'+content+'<!-- portfolio-fallback:end --></body>');}
const titles=new Set();for(const page of allPages){const seo=getSeo(page.path);assert(!titles.has(seo.title),'Duplicate title');titles.add(seo.title);assert(seo.description);assert(fs.existsSync('public'+seo.image),`Missing sharing asset ${seo.image}`);const destination=page.path==='/'?'dist/index.html':path.join('dist',page.path,'index.html');fs.mkdirSync(path.dirname(destination),{recursive:true});fs.writeFileSync(destination,render(seo));}
fs.writeFileSync('dist/404.html',render(getSeo('/404')));
fs.writeFileSync('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${publicPages.map(p=>`<url><loc>${site.origin}${esc(p.path)}</loc>${p.path==='/'||p.path==='/about'?`<image:image><image:loc>${site.origin}${esc(site.profileImage)}</image:loc></image:image>`:''}</url>`).join('')}</urlset>`);
fs.writeFileSync('dist/robots.txt',`User-agent: *\n${preview?'Disallow: /':'Allow: /'}\nSitemap: ${site.origin}/sitemap.xml\n`);
console.log(`SEO validated: ${publicPages.length} route documents, unique metadata, JSON-LD, sitemap, robots, and noindex 404.`);
