import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {publicPages,allPages,getSeo,site} from '../src/seo/pages.mjs';
const titles=new Set(),descriptions=new Set(),sitemap=fs.readFileSync('dist/sitemap.xml','utf8');
for(const page of publicPages){
 const html=fs.readFileSync(page.path==='/'?'dist/index.html':path.join('dist',page.path,'index.html'),'utf8');
 const title=html.match(/<title>(.*?)<\/title>/)?.[1];assert(title&&!titles.has(title),`Duplicate/missing title: ${page.path}`);titles.add(title);
 const description=html.match(/<meta name="description" content="([^"]+)"/g);assert.equal(description?.length,1);assert(!descriptions.has(description[0]));descriptions.add(description[0]);
 const canonical=site.origin+page.path;assert(html.includes(`<link rel="canonical" href="${canonical}">`));assert(sitemap.includes(`<loc>${canonical}</loc>`));
 for(const key of ['og:title','og:description','og:url','og:image','twitter:card','twitter:title','twitter:description','twitter:image'])assert.equal((html.match(new RegExp(`(?:name|property)="${key}"`,'g'))||[]).length,1,key);
 const scripts=[...html.matchAll(/<script type="application\/ld\+json" id="portfolio-structured-data">([\s\S]*?)<\/script>/g)];assert.equal(scripts.length,1);const data=JSON.parse(scripts[0][1]);assert.equal(data['@context'],'https://schema.org');assert(data['@graph'].some(n=>n['@type']==='Person'));assert(data['@graph'].some(n=>n['@type']==='BreadcrumbList'));
 assert(html.includes('<noscript><main'));assert(html.includes('<h1>'));
 for(const [,href] of html.matchAll(/<a href="(\/[^"?#]*)(?:[?#][^"]*)?"/g)){const target=href==='/'?'dist/index.html':path.join('dist',href,'index.html');assert(fs.existsSync(target)||fs.existsSync(path.join('dist',href)),`Broken link ${href} in ${page.path}`);}
}
assert(fs.readFileSync('dist/404.html','utf8').includes('noindex,follow'));assert(sitemap.includes('<loc>'+site.origin+'/blog</loc>'));for(const page of allPages.filter(page=>getSeo(page.path).noindex)){assert(!sitemap.includes('<loc>'+site.origin+page.path+'</loc>'));const html=fs.readFileSync(path.join('dist',page.path,'index.html'),'utf8');assert(html.includes('noindex,follow'));assert(!html.includes('BlogPosting'));}assert(fs.readFileSync('dist/robots.txt','utf8').includes('Sitemap: '+site.origin+'/sitemap.xml'));
console.log(`Validated ${publicPages.length} canonical pages: unique metadata, social tags, parsed JSON-LD, sitemap membership, internal links, and 404 noindex.`);
