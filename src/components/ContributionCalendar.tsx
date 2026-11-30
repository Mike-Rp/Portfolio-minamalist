import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import './ContributionCalendar.css';

type Day = { date: string; count: number; level: number };
const dateOf = (day: Day) => new Date(`${day.date}T00:00:00Z`);
const description = (day: Day) => `${day.count} ${day.count === 1 ? 'contribution' : 'contributions'} on ${new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(dateOf(day))}`;

export default function ContributionCalendar({ days, total }: { days: Day[]; total: number }) {
  const root = useRef<HTMLDivElement>(null);
  const buttons = useRef(new Map<number, HTMLButtonElement>());
  const tooltipId = useId();
  const dismissTimer = useRef<number | undefined>(undefined);
  const dismissSoon = () => { window.clearTimeout(dismissTimer.current); dismissTimer.current = window.setTimeout(() => setTooltip(null), 80); };
  const [active, setActive] = useState(days.length - 1);
  const [tooltip, setTooltip] = useState<{ day: Day; left: number; top: number } | null>(null);
  const offset = days.length ? dateOf(days[0]).getUTCDay() : 0;
  const show = (day: Day, element: HTMLElement) => {
    window.clearTimeout(dismissTimer.current);
    const box = element.getBoundingClientRect();
    setTooltip({ day, left: Math.max(125, Math.min(innerWidth - 125, box.left + box.width / 2)), top: box.top - 8 });
  };
  useEffect(() => {
    const dismiss = () => { window.clearTimeout(dismissTimer.current); setTooltip(null); };
    const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) dismiss(); };
    const escape = (event: globalThis.KeyboardEvent) => { if (event.key === 'Escape') dismiss(); };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    window.addEventListener('scroll', dismiss, true);
    window.addEventListener('resize', dismiss);
    return () => {
      window.clearTimeout(dismissTimer.current);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
      window.removeEventListener('scroll', dismiss, true);
      window.removeEventListener('resize', dismiss);
    };
  }, []);
  const move = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const steps: Record<string, number> = { ArrowRight: 7, ArrowLeft: -7, ArrowDown: 1, ArrowUp: -1 };
    const target = event.key === 'Home' ? 0 : event.key === 'End' ? days.length - 1 : event.key in steps ? Math.max(0, Math.min(days.length - 1, index + steps[event.key])) : null;
    if (target === null) return;
    event.preventDefault();
    setActive(target);
    buttons.current.get(target)?.focus();
  };
  return <div ref={root} className="contribution-calendar">
    <p className="contribution-total">{total.toLocaleString()} contributions in the last year</p>
    <div className="contribution-scroll" data-native-scroll>
        <div className="contribution-grid" role="group" aria-label="Daily GitHub contributions. Use arrow keys to move between days; Home and End move to the first and last day.">
          {Array.from({ length: offset }, (_, i) => <span key={`empty-${i}`} aria-hidden="true" />)}
          {days.map((day, index) => <button key={day.date} ref={el => { if (el) buttons.current.set(index, el); else buttons.current.delete(index); }} type="button" className={`contribution-day level-${Math.max(0, Math.min(4, day.level))}${tooltip?.day.date === day.date ? ' is-selected' : ''}`} tabIndex={active === index ? 0 : -1} aria-label={description(day)} onPointerEnter={event => { if (event.pointerType !== 'touch') show(day, event.currentTarget); }} onPointerLeave={event => { if (event.pointerType !== 'touch' && document.activeElement !== event.currentTarget) dismissSoon(); }} onFocus={event => { setActive(index); const element = event.currentTarget; requestAnimationFrame(() => { if (document.activeElement === element && element.isConnected) show(day, element); }); }} onBlur={dismissSoon} onClick={event => show(day, event.currentTarget)} onKeyDown={event => move(event, index)} />)}
        </div>
    </div>
    <div className="contribution-legend" aria-label="Contribution intensity from less to more">Less {[0,1,2,3,4].map(level => <span className={`level-${level}`} key={level} aria-hidden="true" />)} More</div>
    {tooltip && createPortal(<div id={tooltipId} className="contribution-tooltip" aria-hidden="true" style={{ left: tooltip.left, top: tooltip.top }}>{description(tooltip.day)}</div>, document.body)}
  </div>;
}

