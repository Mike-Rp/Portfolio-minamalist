import { switchThemeWithGrain } from './components/themeGrainTransition';
let changing=false;
export async function togglePortfolioTheme() {
 if(changing)return;
 changing=true;
 const next=document.documentElement.dataset.theme==='dark'?'light':'dark';
 const apply=()=>{
  document.documentElement.dataset.theme=next;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',next==='dark'?'#111216':'#ffffff');
  try{localStorage.setItem('portfolio-theme',next);}catch{/* Preference still applies without storage. */}
  window.dispatchEvent(new Event('portfolio-theme-change'));
 };
 try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)apply();else await switchThemeWithGrain(apply);}finally{changing=false;}
}
