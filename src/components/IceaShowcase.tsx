import { useState } from 'react';
import type { PortfolioProject } from '../projectData';
import ScrollReveal from './ScrollReveal';
import ProjectVideoCover from './ProjectVideoCover';
import './IceaShowcase.css';
export default function IceaShowcase({media}:{media:NonNullable<PortfolioProject['iceaMedia']>}) {
  const [active,setActive]=useState(0);
  return <div className="icea-media">
    <ScrollReveal><div className="icea-screen-stage">
      {[-1,0,1].map(offset=>{const index=(active+offset+media.screens.length)%media.screens.length;const screen=media.screens[index];return <div key={offset} className={`icea-phone ${offset===0?'is-current':'is-neighbor'}`} aria-hidden={offset!==0}><img key={screen.image} src={screen.image} alt={`${screen.title} UI design`} /></div>})}
    </div><div className="icea-screen-selector" role="group" aria-label="Choose UI screen">{media.screens.map((screen,index)=><button type="button" key={screen.title} aria-pressed={active===index} onClick={()=>setActive(index)}>{screen.title}</button>)}</div><p className="icea-caption">Original UI screen designs · Select a screen to explore the concept.</p></ScrollReveal>
    <ScrollReveal><div className="icea-demo"><figure><ProjectVideoCover cover={{src:media.video,poster:media.screens[0].image,hasAudio:false}} name="ICEA original demonstration" /><figcaption>Original ICEA video demonstration</figcaption></figure><figure><a href={media.screens[active].image} target="_blank" rel="noopener noreferrer"><img src={media.screens[active].image} alt={`${media.screens[active].title} screen`} loading="lazy" /></a><figcaption>{media.screens[active].title} · UI concept</figcaption></figure></div></ScrollReveal>
    <div className="icea-boards">{media.boards.map((board,index)=><ScrollReveal key={board.image} className={index===0||index===5?'icea-board-wide':''}><figure><a href={board.image} target="_blank" rel="noopener noreferrer"><img src={board.image} alt={board.title} loading="lazy" /></a><figcaption>{board.title}</figcaption></figure></ScrollReveal>)}</div>
  </div>;
}
