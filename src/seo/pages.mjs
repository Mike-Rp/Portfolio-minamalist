import site from './site.json' with { type: 'json' };
import content from '../content/projects.json' with { type: 'json' };
import { getPageImages } from './images.mjs';
import posts from '../content/posts.json' with { type: 'json' };
export { site };
const blogPages = posts.filter(post => post.status !== 'draft').map(post => ({ path: '/blog/'+post.slug, title: post.title+' — Mikhail Respicio', description: post.description, name: post.title, image: post.socialImage || post.cover.image || post.sections.flatMap(section=>section.images||[]).at(-1)?.src || site.sharingImage, post, noindex: post.status !== 'published' }));
const selected = [...content.softwareShowcaseIds.map(id => content.software.find(p => p.id === id)), ...content.creativeShowcaseIds.map(id => content.creative.find(p => p.id === id))];
const sections = [
 ['/blog', 'Blog — Milestones & Personal Stories | Mikhail Respicio', 'A collection of milestones, personal experiences, lessons learned, and stories from my journey in design and technology.'],
 ['/', 'Mikhail Respicio — Web Developer, UI/UX & Graphic Designer', 'Mikhail Respicio is a software developer, UI/UX designer, and graphic designer in the Philippines. Explore software projects, creative work, and experience.'],
 ['/about', 'About Mikhail Respicio — Developer & Multidisciplinary Designer', 'Meet Mikhail Respicio, an Information Technology student and multidisciplinary designer combining software development, branding, motion design, and UI/UX.'],
 ['/projects', 'Software & Creative Projects — Mikhail Respicio', 'Explore Mikhail Respicio’s web applications, interactive software, graphic design, and mobile UI concepts, with original artwork and detailed case studies.'],
 ['/experience', 'Professional Experience — Mikhail Respicio', 'Explore Mikhail Respicio’s experience in Telegram Mini Apps, graphic design, motion design, web development, social media management, and video editing.'],
 ['/stack', 'Stack & Skills — Mikhail Respicio', 'Discover the frontend technologies, backend tools, design software, and creative disciplines Mikhail Respicio uses to build digital experiences.'],
 ['/certifications', 'Certifications & Learning — Mikhail Respicio', 'View Mikhail Respicio’s documented learning milestones across development, technology, graphic design, and UI/UX, with original certificate links.'],
 ['/contact', 'Contact Mikhail Respicio — Software & Design', 'Contact Mikhail Respicio about software development, UI/UX design, or graphic design. Send a message directly through the portfolio contact form.'],
 ['/links', 'Links — Mikhail Respicio', 'Find Mikhail Respicio online through his official Facebook, LinkedIn, GitHub, and email links for software development, design, and professional connections.'],
];
export const publicPages = [...sections.map(([path,title,description])=>({path,title,description,name:path==='/'?site.name:path==='/about'?'More about me':path==='/projects'?'Projects':path==='/experience'?'Experience':title.split(' — ')[0],image:site.sharingImage})), ...selected.map(project=>({path:project.detailPageUrl,kind:content.softwareShowcaseIds.includes(project.id)?'software':'creative',title:`${project.name} — Mikhail Respicio`,description:project.seoDescription || project.shortDescription || project.about || project.description,name:project.name,openGraphTitle:project.openGraphTitle,imageDimensions:project.sharingImageDimensions,image:project.sharingImage || project.videoCover?.poster || project.coverImage || project.thumbnailImage || site.sharingImage,project}))];
export const allPages = [...publicPages, ...blogPages];
publicPages.push(...blogPages.filter(page => !page.noindex));
export function getSeo(path) {
 const page=allPages.find(page=>page.path===path);
 if(!page)return {path,title:'Page not found — Mikhail Respicio',description:'This portfolio page is unavailable. Explore Mikhail Respicio’s software and design projects.',name:'Page not found',image:site.sharingImage,noindex:true,schema:{'@context':'https://schema.org','@graph':[]}};
 const url=site.origin+page.path,personId=site.origin+'/#person',websiteId=site.origin+'/#website';
 const person={'@type':'Person','@id':personId,name:site.name,description:site.description,url:site.origin+'/',image:site.origin+site.profileImage,jobTitle:site.roles,knowsAbout:site.skills,sameAs:site.sameAs};
 const website={'@type':'WebSite','@id':websiteId,url:site.origin+'/',name:site.name,alternateName:`${site.name} — Portfolio`,inLanguage:'en',publisher:{'@id':personId}};
 const crumbs=[{name:'Home',item:site.origin+'/'}];if(page.path!=='/'){if(page.post)crumbs.push({name:'Blog',item:site.origin+'/blog'});if(page.project)crumbs.push({name:'Projects',item:site.origin+'/projects'});crumbs.push({name:page.name,item:url});}
 const breadcrumb={'@type':'BreadcrumbList','@id':url+'#breadcrumbs',itemListElement:crumbs.map((crumb,index)=>({'@type':'ListItem',position:index+1,...crumb}))};
 const profile=page.path==='/'||page.path==='/about';
 const webpage={'@type':profile?'ProfilePage':'WebPage','@id':url+'#page',url,name:page.title,description:page.description,isPartOf:{'@id':websiteId},breadcrumb:{'@id':breadcrumb['@id']},...(profile?{mainEntity:{'@id':personId}}:{})};
 const graph=[person,website,breadcrumb,webpage];
 if(page.project){const p=page.project;const software=content.softwareShowcaseIds.includes(p.id);const work={'@type':software?'SoftwareApplication':'CreativeWork','@id':url+'#project',name:p.name,description:page.description,url,image:site.origin+page.image,isPartOf:{'@id':websiteId},...(software?{applicationCategory:['impostor-game','huddle'].includes(p.id)?'GameApplication':'WebApplication',operatingSystem:'Web browser'}:{genre:p.category}),...(p.competitionAward?{award:p.competitionAward}:{}),...(p.id==='gwa-calculator'?{creator:{'@type':'Person',name:'limtechlabs'}}:{})};graph.push(work);webpage.mainEntity={'@id':work['@id']};}
 if(page.post && !page.noindex){const post=page.post;const article={'@type':'BlogPosting','@id':url+'#article',headline:post.title,description:post.description,url,image:[...new Set([site.origin+page.image,...getPageImages(page).map(item=>site.origin+item.src)])],author:{'@id':personId},publisher:{'@id':personId},mainEntityOfPage:{'@id':webpage['@id']},...(post.date?{datePublished:post.date}:{})};graph.push(article);webpage.mainEntity={'@id':article['@id']};}
 return {...page,noindex:Boolean(page.noindex),schema:{'@context':'https://schema.org','@graph':graph}};
}
