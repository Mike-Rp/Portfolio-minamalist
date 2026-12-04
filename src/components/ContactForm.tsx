import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import './ContactForm.css';

type Ticket = { ticket: string; mock?: boolean };
type Submission = { firstName: string; lastName: string; email: string; message: string; website: string; ticket: string };
type Result = { status?: 'sent' | 'confirmation_pending'; message: string };

export default function ContactForm({ compact = false, active = true }: { compact?: boolean; active?: boolean }) {
  const id = useId();
  const isActive = useRef(active);
  isActive.current = active;
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [mock, setMock] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState('');
  const ticket = useRef<Promise<Ticket> | null>(null);
  const inFlight = useRef(false);
  const pending = useRef<Submission | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const status = useRef<HTMLDivElement>(null);
  const alive = useRef(true);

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
      setResult(data);
      if (data.status === 'confirmation_pending') pending.current = payload;
      else { pending.current = null; form.current?.reset(); }
      requestAnimationFrame(() => { if (isActive.current) status.current?.focus({ preventScroll: true }); });
    } catch (reason) {
      if (alive.current) setError(reason instanceof Error ? reason.message : 'Something went wrong. Please try again.');
    } finally {
      inFlight.current = false;
      if (alive.current) setBusy(false);
    }
  }

  return <section className={`contact-content${compact ? ' is-compact' : ''}`} aria-label="Send Mikhail a message">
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
        {result && <div ref={status} tabIndex={-1} className="contact-result">{mock ? 'Local test completed. No real email was sent.' : result.message}</div>}
      </div>
      {!ready && error && <button className="contact-send" type="button" onClick={() => {
        setError('');
        const request = prepare(); ticket.current = request;
        request.then(data => { if (alive.current) { setReady(true); setMock(Boolean(data.mock)); } }).catch(reason => { if (alive.current) setError(reason.message); });
      }}>Reload form</button>}
      <div className="contact-form-footer">
      <p id={`${id}-note`} className="contact-note">This will be sent to my email. A confirmation email will be sent to the email you provided.</p>
      {result?.status !== 'sent' && <button className="contact-send" type="submit" disabled={busy || !ready}>
        <span>{busy ? 'Sending…' : result?.status === 'confirmation_pending' ? 'Retry confirmation' : compact ? 'Send' : 'Send message'}</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10" /></svg>
      </button>}
      </div>
    </form>
  </section>;
}
