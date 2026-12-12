import about from '../content/about.json' with { type: 'json' };
import projects from '../content/projects.json' with { type: 'json' };
import posts from '../content/posts.json' with { type: 'json' };
import site from './site.json' with { type: 'json' };
const selected = [...projects.softwareShowcaseIds.map(id=>projects.software.find(p=>p.id===id)),...projects.creativeShowcaseIds.map(id=>projects.creative.find(p=>p.id===id))];
const image = (src,alt,caption) => ({src,alt,caption});
const profile = image(site.profileImage,'Mikhail Respicio, software developer and multidisciplinary designer based in the Philippines.');
const raster = src => typeof src==='string' && /^\/(?!\/)/.test(src) && /\.(?:png|jpe?g|webp|avif)$/i.test(src);
export function getPageImages(page) {
 if(page.noindex)return [];
 let images=[];
 if(page.path==='/')images=[profile,...selected.map(p=>image(p.thumbnailImage,`${p.name} project thumbnail`))];
 if(page.path==='/about')images=[profile,...about.photos];
 if(page.path==='/projects')images=selected.map(p=>image(p.videoCover?.poster||p.coverImage,`${p.name} project cover`));
 if(page.path==='/blog')images=posts.filter(p=>p.status==='published'&&p.cover.image).map(p=>image(p.cover.image,p.cover.alt||p.title));
 if(page.post&&page.post.status==='published')images=[image(page.post.cover.image,page.post.cover.alt||page.post.title),...page.post.sections.flatMap(section=>section.images||[])];
 if(page.project){const p=page.project;images=p.devugMedia||p.huddleMedia||p.internshipMedia?[]:[image(p.videoCover?.poster||p.coverImage,`${p.name} project cover`)];
  if(p.internshipMedia)images.push(...[...p.internshipMedia.desktop,...p.internshipMedia.mobile].map(item=>image(item.image,item.alt)));
  if(p.huddleMedia)images.push(...[...p.huddleMedia.desktop,...p.huddleMedia.mobile].map(item=>image(item.image,item.alt)));
  if(p.devugMedia)images.push(...[...p.devugMedia.desktop,...p.devugMedia.mobile].map(item=>image(item.image,item.alt)));
  if(p.id==='impostor-game')images.push(...p.gallery.map(src=>image(src,'Find the Impostor game interface')));
  if(p.id==='bloom-haven')images.push(...p.gallery.map((src,index)=>image(src,['Bloom Haven promotional banner','Bloom Haven mobile shopping mockup','Bloom Haven brand identity','Bloom Haven typography and color palette','Bloom Haven favorites and menu interface','Bloom Haven shopping screens','Bloom Haven user-flow diagram','Bloom Haven welcome-screen mockup'][index]||'Bloom Haven design presentation')));
  if(p.iceaMedia)images.push(...p.iceaMedia.screens.map(screen=>image(screen.image,`ICEA ${screen.title} mobile UI design`)),...p.iceaMedia.boards.map(board=>image(board.image,`ICEA ${board.title}`)));
  if(p.interactiveGallery)images.push(...p.interactiveGallery.map(item=>image(item.image,item.title)));
  if(p.journey)images.push(...p.journey.milestones.map(milestone=>image(milestone.image,milestone.alt,milestone.title)));
 }
 return [...new Map(images.filter(item=>raster(item.src)).map(item=>[item.src,item])).values()];
}
