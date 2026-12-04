import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import ContactForm from './ContactForm';
import { lockPageScroll } from '../scroll/usePortfolioScroll';
import './ContactPopover.css';

type Props = { open: boolean; trigger: RefObject<HTMLButtonElement | null>; onClose: () => void; pathname: string };

export default function ContactPopover({ open, trigger, onClose, pathname }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [visited, setVisited] = useState(false);
  const [sheet, setSheet] = useState(() => matchMedia('(max-width: 1199px)').matches);
  const [closing, setClosing] = useState(false);
  const [position, setPosition] = useState<CSSProperties>({});
  const [sentHeight, setSentHeight] = useState<number>();
  const [hasSent, setHasSent] = useState(false);
  const lastPanelHeight = useRef(0);
  const restoreFocus = useRef(true);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const previousPath = useRef(pathname);

  const finish = useCallback(() => {
    const panel = dialog.current;
    panel?.close();
    setClosing(false);
    onCloseRef.current();
    if (restoreFocus.current) {
      const button = trigger.current;
      const target = button?.getClientRects().length && button.getBoundingClientRect().left >= 0 ? button : document.querySelector<HTMLButtonElement>('.menu-toggle');
      target?.focus({ preventScroll: true });
    }
  }, [trigger]);
  const close = useCallback((restore = true) => {
    restoreFocus.current = restore;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) finish();
    else setClosing(true);
  }, [finish]);
  const deliveryState = useCallback((state: 'sending' | 'sent' | 'idle') => {
    if (state === 'sending') setSentHeight(dialog.current?.getBoundingClientRect().height || lastPanelHeight.current || undefined);
    else if (state === 'sent') setHasSent(true);
    else setSentHeight(undefined);
  }, []);

  useEffect(() => {
    if (!open) {
      if (hasSent) { setVisited(false); setHasSent(false); setSentHeight(undefined); }
      return;
    }
    if (!hasSent || closing) return;
    // Start the 2.5-second hold after the short outgoing form fade.
    const timer = setTimeout(() => close(), matchMedia('(prefers-reduced-motion: reduce)').matches ? 2500 : 2680);
    return () => clearTimeout(timer);
  }, [open, hasSent, closing, close]);

  useEffect(() => {
    const query = matchMedia('(max-width: 1199px)');
    const update = () => setSheet(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    setVisited(true); setClosing(false); restoreFocus.current = true;
    const panel = dialog.current!;
    if (sheet) panel.showModal(); else panel.show();
    const release = sheet ? lockPageScroll() : () => {};
    const measure = () => {
      const viewport = window.visualViewport;
      const width = viewport?.width || innerWidth;
      const height = viewport?.height || innerHeight;
      const top = viewport?.offsetTop || 0;
      const left = viewport?.offsetLeft || 0;
      const maxHeight = Math.max(0, height - (sheet ? 8 : 24));
      const bounds = trigger.current?.getBoundingClientRect();
      const sidebar = trigger.current?.closest('.sidebar')?.getBoundingClientRect();
      const panelWidth = sheet ? Math.min(560, width) : Math.min(430, width - 24);
      const panelHeight = Math.min(panel.offsetHeight, maxHeight);
      if (panel.offsetHeight) lastPanelHeight.current = panel.offsetHeight;
      const next: CSSProperties = {
        width: panelWidth, maxHeight,
        left: sheet ? left + (width - panelWidth) / 2 : Math.max(left + 12, Math.min((sidebar?.right || bounds?.right || 12) + 12, left + width - panelWidth - 12)),
        top: sheet ? top + height - panelHeight : Math.max(top + 12, Math.min(bounds?.top || top + 12, top + height - panelHeight - 12)),
      };
      setPosition(previous => previous.width === next.width && previous.maxHeight === next.maxHeight && previous.left === next.left && previous.top === next.top ? previous : next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(panel);
    if (trigger.current) observer.observe(trigger.current);
    const sidebar = trigger.current?.closest('.sidebar');
    if (sidebar) observer.observe(sidebar);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, { passive: true });
    visualViewport?.addEventListener('resize', measure);
    visualViewport?.addEventListener('scroll', measure);
    // Avoid raising a mobile keyboard before the visitor chooses a field.
    panel.querySelector<HTMLButtonElement>('.contact-popover-close')?.focus({ preventScroll: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure); window.removeEventListener('scroll', measure);
      visualViewport?.removeEventListener('resize', measure); visualViewport?.removeEventListener('scroll', measure);
      panel.close(); release();
    };
  }, [open, sheet, trigger]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (sheet || dialog.current?.contains(event.target as Node) || trigger.current?.contains(event.target as Node)) return;
      close(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (!sheet && event.key === 'Escape') { event.preventDefault(); close(); }
    };
    // If another existing overlay is opened, dismiss without stealing its focus.
    const overlays = new MutationObserver(() => {
      if ([...document.querySelectorAll('dialog[open]')].some(element => element !== dialog.current)) { restoreFocus.current = false; finish(); }
    });
    overlays.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
    document.addEventListener('pointerdown', outside);
    window.addEventListener('keydown', escape);
    return () => { overlays.disconnect(); document.removeEventListener('pointerdown', outside); window.removeEventListener('keydown', escape); };
  }, [open, sheet, close, finish, trigger]);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    if (open) { restoreFocus.current = false; finish(); }
  }, [pathname, open, finish]);

  useEffect(() => {
    if (!closing) return;
    const timer = setTimeout(finish, 220);
    return () => clearTimeout(timer);
  }, [closing, finish]);

  return createPortal(<dialog ref={dialog} id="global-contact-popover" className={`contact-popover${sheet ? ' is-sheet' : ''}`} style={{ ...position, height: sentHeight }} aria-label="Contact Mikhail Respicio" aria-modal={sheet || undefined} data-native-scroll data-closing={closing || undefined}
    onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => {
      if (!sheet || event.target !== event.currentTarget) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
    }}
    onKeyDown={event => {
      if (!sheet || event.key !== 'Tab') return;
      const controls = [...event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled):not([tabindex="-1"]),textarea:not(:disabled)')].filter(element => element.getClientRects().length);
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && (document.activeElement === first || !event.currentTarget.contains(document.activeElement))) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }}>
    <div className="contact-popover-shell">
      <div className="contact-popover-top"><span className="contact-popover-handle" aria-hidden="true" /><button type="button" className="contact-popover-close" aria-label="Close contact form" onClick={() => close()}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6" /></svg></button></div>
      <div className="contact-popover-body" data-native-scroll>
        {(visited || open) && <ContactForm compact active={open && !closing} onDeliveryState={deliveryState} />}
      </div>
    </div>
  </dialog>, document.body);
}
