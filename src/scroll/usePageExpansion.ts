import { useState } from 'react';
// UI state belongs to its history entry, so Back restores the same page height.
export function usePageExpansion(key:string) {
 const [expanded,setExpanded]=useState(()=>!!history.state?.portfolioView?.[key]);
 const toggle=()=>{const next=!expanded;history.replaceState({...history.state,portfolioView:{...history.state?.portfolioView,[key]:next}},'');setExpanded(next);};
 return [expanded,toggle] as const;
}
