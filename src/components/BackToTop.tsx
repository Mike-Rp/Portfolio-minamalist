import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { scrollPortfolioTo } from '../scroll/usePortfolioScroll';
import './BackToTop.css';
export default function BackToTop(){
 const [visible,setVisible]=useState(false),[blocked,setBlocked]=useState(false);
 const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 useEffect(()=>{
  const hide=()=>{clearTimeout(timer.current);setVisible(false);};
  const scroll=()=>{clearTimeout(timer.current);if(window.scrollY<300){setVisible(false);return;}setVisible(true);timer.current=setTimeout(()=>setVisible(false),1500);};
  const overlays=()=>{const open=!!document.querySelector('dialog[open],.menu-toggle[aria-expanded="true"],.sidebar.is-open');setBlocked(open);if(open)hide();};
  const observer=new MutationObserver(overlays);observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open','aria-expanded','class'],childList:true});
  overlays();window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('popstate',hide);
  return()=>{hide();observer.disconnect();window.removeEventListener('scroll',scroll);window.removeEventListener('popstate',hide);};
 },[]);
 return createPortal(<button className="back-to-top" type="button" aria-label="Back to top" data-visible={visible&&!blocked} tabIndex={visible&&!blocked?0:-1} aria-hidden={!visible||blocked} onClick={()=>{setVisible(false);scrollPortfolioTo(0);}}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 7-7 7 7M12 5v14"/></svg></button>,document.body);
}
