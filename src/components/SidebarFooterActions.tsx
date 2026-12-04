import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import './SidebarFooterActions.css';

export default function SidebarFooterActions({ children }: { children: ReactNode }) {
 const id = useId();
 const root = useRef<HTMLDivElement>(null);
 const [tip, setTip] = useState<{ label: string; x: number; y: number } | null>(null);
 const trigger = useRef<HTMLElement | null>(null);
 const hide = () => { trigger.current?.removeAttribute('aria-describedby'); trigger.current = null; setTip(null); };
 const show = (element: HTMLElement) => {
  const control = element.closest<HTMLElement>('a,button');
  if (!control || !root.current?.contains(control)) return;
  const label = control.getAttribute('aria-label');
  if (!label) return;
  trigger.current?.removeAttribute('aria-describedby'); trigger.current = control; control.setAttribute('aria-describedby', id);
  const rect = control.getBoundingClientRect();
  setTip({ label, x: Math.max(90, Math.min(innerWidth - 90, rect.left + rect.width / 2)), y: rect.top - 9 });
 };
 useEffect(() => {
  const clear = () => { trigger.current?.removeAttribute('aria-describedby'); trigger.current = null; setTip(null); };
  const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') clear(); };
  window.addEventListener('scroll', clear, true); window.addEventListener('resize', clear); window.addEventListener('keydown', escape);
  return () => { trigger.current?.removeAttribute('aria-describedby'); window.removeEventListener('scroll', clear, true); window.removeEventListener('resize', clear); window.removeEventListener('keydown', escape); };
 }, []);
 return <div ref={root} className="sidebar-foot-actions" onPointerOver={event => { if (event.pointerType === 'mouse') show(event.target as HTMLElement); }} onPointerOut={event => { if (!(event.relatedTarget instanceof Node) || !trigger.current?.contains(event.relatedTarget)) hide(); }} onFocus={event => { if (event.target.matches(':focus-visible')) show(event.target); }} onBlur={hide} onPointerDown={hide}>
 {children}
 {createPortal(<div id={id} role="tooltip" className="sidebar-control-tooltip" data-visible={!!tip} style={{ left: tip?.x, top: tip?.y }}>{tip?.label}</div>, document.body)}
 </div>;
}
