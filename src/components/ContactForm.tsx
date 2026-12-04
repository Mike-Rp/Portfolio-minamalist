import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import './ContactForm.css';

type Ticket = { ticket: string; mock?: boolean };
type Submission = { firstName: string; lastName: string; email: string; message: string; website: string; ticket: string };
type Result = { status?: 'sent' | 'confirmation_pending'; message: string };

export default function ContactForm({ compact = false, active = true, onDeliveryState }: { compact?: boolean; active?: boolean; onDeliveryState?: (state: 'sending' | 'sent' | 'idle') => void }) {
  const id = useId();
  const isActive = useRef(active);
  isActive.current = active;
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [mock, setMock] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState('');
  const [successHeight, setSuccessHeight] = useState<number>();
  const stage = useRef<HTMLElement>(null);
  const lastHeight = useRef(0);
  const ticket = useRef<Promise<Ticket> | null>(null);
  const inFlight = useRef(false);
  const pending = useRef<Submission | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const status = useRef<HTMLDivElement>(null);
  const alive = useRef(true);
  const sent = result?.status === 'sent';

  useEffect(() => {
    const element = stage.current;
    if (!element || sent) return;
    const observer = new ResizeObserver(() => { if (element.offsetHeight) lastHeight.current = element.offsetHeight; });
    observer.observe(element);
    return () => observer.disconnect();
  }, [sent]);

  useEffect(() => {
    if (!sent) return;
    // Clear values after the outgoing form has faded, rather than flashing
    // empty fields during the transition. The layout skeleton stays in place.
    const timer = setTimeout(() => form.current?.reset(), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180);
    return () => clearTimeout(timer);
  }, [sent]);

  async function prepare(signal?: AbortSignal): Promise<Ticket> {
    const response = await fetch('/api/contact', { headers: { 'Content-Type': 'application/json' }, signal, cache: 'no-store' });
    const data = await response.json().catch(() => null);
    if (!response.ok || !data?.ticket) throw new Error(data?.message || 'The form is temporarily unavailable. Please try again later.');
    return data;
  }
  useEffect(() => {
    alive.current = true;
    const controller = new AbortController();
    const request = prepare(controller.signal);
    ticket.current = request;
    request.then(data => { if (alive.current) { setReady(true); setMock(Boolean(data.mock)); } }).catch(reason => { if (alive.current && !controller.signal.aborted) setError(reason.message); });
    return () => { alive.current = false; controller.abort(); };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || result?.status === 'sent') return;
    if (!form.current?.reportValidity()) return;
    let succeeded = false;
    onDeliveryState?.('sending');
    inFlight.current = true; setBusy(true); setError('');
    try {
      let payload = pending.current;
      if (!payload) {
        const fields = new FormData(event.currentTarget);
        const token = await (ticket.current || prepare());
        payload = { firstName: String(fields.get('firstName') || ''), lastName: String(fields.get('lastName') || ''), email: String(fields.get('email') || ''), message: String(fields.get('message') || ''), website: String(fields.get('website') || ''), ticket: token.ticket };
      }
      const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: AbortSignal.timeout(25_000) });
      const data: Result = await response.json().catch(() => ({ message: 'The request could not be confirmed. Please retry the same message.' }));
      if (!response.ok || !['sent', 'confirmation_pending'].includes(data.status || '')) throw new Error(data.message);
      if (!alive.current) return;
      if (data.status === 'sent') {
        setSuccessHeight(stage.current?.offsetHeight || lastHeight.current || undefined);
        succeeded = true;
        onDeliveryState?.('sent');
      }
      setResult(data);
      if (data.status === 'confirmation_pending') pending.current = payload;
      else pending.current = null;
      requestAnimationFrame(() => { if (isActive.current) status.current?.focus({ preventScroll: true }); });
    } catch (reason) {
      if (alive.current) setError(reason instanceof Error ? reason.message : 'Something went wrong. Please try again.');
    } finally {
      inFlight.current = false;
      if (alive.current && !succeeded) onDeliveryState?.('idle');
      if (alive.current) setBusy(false);
    }
  }

  return <section ref={stage} className={`contact-content${compact ? ' is-compact' : ''}${sent ? ' is-sent' : ''}`} style={sent ? { height: successHeight } : undefined} aria-label="Send Mikhail a message">
    <div className="contact-form-view" inert={sent || undefined} aria-hidden={sent || undefined}>
    {!compact && <p className="contact-intro">Have an idea, a project, or just want to say hello? I'd love to hear from you.</p>}
    {mock && <p className="contact-test-note" role="status">Local preview: email delivery is simulated. No emails will be sent.</p>}
    <form ref={form} className="contact-form" onSubmit={submit} aria-busy={busy}>
      <fieldset disabled={busy || Boolean(result)}>
        <legend className="contact-sr-only">Your contact details and message</legend>
        <div className="contact-names">
          <label htmlFor={`${id}-first`}>First name<input id={`${id}-first`} name="firstName" autoComplete="given-name" maxLength={80} required placeholder="First name" /></label>
          <label htmlFor={`${id}-last`}>Last name<input id={`${id}-last`} name="lastName" autoComplete="family-name" maxLength={80} required placeholder="Last name" /></label>
        </div>
        <label htmlFor={`${id}-email`}>Email<input id={`${id}-email`} name="email" type="email" autoComplete="email" inputMode="email" autoCapitalize="none" spellCheck={false} maxLength={254} required placeholder="you@example.com" /></label>
        <label htmlFor={`${id}-message`}>Message<textarea id={`${id}-message`} name="message" autoComplete="off" minLength={10} maxLength={5000} rows={6} required placeholder="Tell me what's on your mind…" aria-describedby={`${id}-note`} /></label>
        <div className="contact-trap" aria-hidden="true"><label htmlFor={`${id}-website`}>Leave this field empty<input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" /></label></div>
      </fieldset>
      <div className="contact-feedback" aria-live="polite" aria-atomic="true">
        {error && <p role="alert">{error}</p>}
        {result?.status === 'confirmation_pending' && <div ref={status} tabIndex={-1} className="contact-result">{mock ? 'Local test: inquiry accepted, confirmation pending. No real email was sent.' : result.message}</div>}
      </div>
      {!ready && error && <button className="contact-send" type="button" onClick={() => {
        setError('');
        const request = prepare(); ticket.current = request;
        request.then(data => { if (alive.current) { setReady(true); setMock(Boolean(data.mock)); } }).catch(reason => { if (alive.current) setError(reason.message); });
      }}>Reload form</button>}
      <div className="contact-form-footer">
      <p id={`${id}-note`} className="contact-note">This will be sent to my email. A confirmation email will be sent to the email you provided.</p>
      <button className="contact-send" type="submit" disabled={busy || !ready || sent} aria-label={busy ? 'Sending message' : undefined}>
        <span>{busy && !compact ? 'Sending…' : result?.status === 'confirmation_pending' ? 'Retry confirmation' : compact ? 'Send' : 'Send message'}</span>
        {busy ? <svg className="contact-loading" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="8" opacity=".2" /><path d="M12 4a8 8 0 0 1 8 8" strokeLinecap="round" /></svg>
          : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10" /></svg>}
      </button>
      </div>
    </form>
    </div>
    {sent && <div ref={status} className="contact-success" role="status" aria-live="polite" aria-atomic="true" tabIndex={-1}>
      <div className="contact-success-content">
        <svg className="contact-success-graphic" viewBox="0 0 80 80" fill="none" stroke="currentColor" aria-hidden="true">
          <circle className="contact-success-circle" cx="40" cy="40" r="31" strokeWidth="1.4" pathLength="1" transform="rotate(-90 40 40)" />
          <path className="contact-success-check" d="m26 40 10 10 18-19" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" pathLength="1" />
        </svg>
        <p className="contact-success-label">Sent</p>
      </div>
      <span className="contact-sr-only">{mock ? 'Local preview only. Submission simulated; no real email was sent.' : 'Your message was accepted for email delivery. A confirmation email was requested.'}</span>
    </div>}
  </section>;
}
