import { projectBackDestination } from '../scroll/projectOrigin';
export default function ProjectBackLink({navigate}:{navigate:(path:string)=>void}) {
 const back=projectBackDestination();
 return <a className="project-detail-text-link" href={back.path} onClick={event=>{if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();navigate(back.contextual?'@project-back':back.path);}}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m12 5-7 7 7 7M5 12h14"/></svg>{back.label}</a>;
}
