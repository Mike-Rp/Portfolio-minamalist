# Contact form review

The owner has approved this implementation for production deployment. Local tests use simulated delivery; real delivery must be checked separately during release. No production credentials need to be retrieved.

## Local preview

Run `npm run dev:contact:mock` in one terminal, then `npm run dev -- --host 127.0.0.1` in another. Open `/contact` on the Vite address. A visible notice explicitly identifies simulated email delivery. The mock transport is only imported by development/test scripts, never by `api/contact.mjs`.

For a production-build preview, run `npm run build`, keep the mock API running, and use `npm run preview -- --host 127.0.0.1` instead. The Vite proxy only affects these local development/preview servers. Production `/api/contact` is an automatically discovered Node.js Vercel Function, not a static rewrite.

## Files and configuration

- `src/components/ContactForm.tsx` / `.css`: accessible form, mobile layout, Figtree scoped to Contact, pending/error/success and confirmation retry states.
- `api/contact.mjs`: deployed GET/POST entry point.
- `server/contact.mjs`: validation, origin checks, body limits, signed anti-spam timing ticket, email delivery and duplicate/rate protection.
- `server/contact-email.mjs`: HTML and plain-text inquiry and confirmation templates. The portfolio identity and domain reuse the existing site configuration.
- `tests/contact.test.mjs`: mocked backend tests; `npm run test:contact`.
- `public/fonts/Figtree-Latin.woff2` and `Figtree-OFL.txt`: self-hosted official font and license; no new packages.

Uses only server-side `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, and `CONTACT_TO_EMAIL`, already configured by the owner in Vercel. No `VITE_` variables or API credentials are included in client code. `.env` files are ignored. `CONTACT_FROM_EMAIL` can be a plain address or a display-name/address pair; the backend formats the public sender as `Mikhail Respicio <contact@mail.respiciomikhail.site>`. The configured sender address must match that approved professional mailbox; a mismatch fails closed instead of exposing a private address. `CONTACT_TO_EMAIL` remains the private inquiry destination. Inquiry Reply-To is the validated visitor address. Confirmation Reply-To is the professional mailbox, whose incoming delivery the owner confirmed on December 4, 2026. The private destination is never copied into the confirmation headers or template.

## Delivery, duplicate protection, and spam limits

The form gets a signed, IP-bound ticket. It must be at least two seconds old, expires after two hours, and is combined with a hidden honeypot. The body is limited to 12KB; names to 80 characters, email to 254, and the message to 10–5,000. Names and text are normalized; email headers reject control characters; HTML output is escaped. The confirmation quotes the visitor's message as escaped text, with explicit line breaks and wrapping opportunities for long tokens. It does not generate links from submitted content. Its plain-text alternative retains the original message.

Delivery is capped to **one distinct inquiry per public IP per fixed ten-minute bucket**, including across cold starts or simultaneous instances. This uses a server-secret HMAC as the Resend idempotency key for that IP bucket. An identical retry retrieves the same provider receipt; a different payload in the same bucket receives a conflict translated to HTTP 429. No in-memory counter is presented as a distributed rate limiter. People sharing a network share this limit. Fixed buckets permit two messages around a boundary, unlike a sliding-window limiter. This limits email sends, not every HTTP invocation. Vercel's existing platform protections still apply; higher-volume abuse may warrant a WAF request-rate rule or CAPTCHA later.

The trusted IP comes only from Vercel's `x-vercel-forwarded-for`; production fails closed if absent. Local development uses a loopback identity. Production POSTs require the configured canonical Origin; ticket GETs also accept same-origin browser fetch metadata. These checks are additional protections, not bot authentication.

Resend retains idempotency receipts for 24 hours. The two-hour signed-ticket expiry is shorter than that window, and inquiry/confirmation keys are independent. **Retry the same payload with its original ticket** after an ambiguous timeout. Do not change keys or mint new tickets automatically on retry. Once the inquiry is accepted, a failed confirmation returns HTTP 202 with an explicit partial-success message and a “Retry confirmation” action that preserves the original payload/ticket. It cannot resend the inquiry during the retention period. There is no background retry queue; after ticket expiry, use Resend delivery records to inspect failures instead of submitting a new inquiry blindly.

HTTP 200 means Resend accepted both sends, not proof of inbox delivery; 202 means inquiry accepted / confirmation not confirmed; 503 is never shown as success. Logs contain only status/category, not submitted content, addresses, credentials, or provider response bodies. Browser fields are not saved to localStorage/sessionStorage.

## Review and later release

The supplied `portfolio-skill.md` contains the monochrome/Figtree design system but no contact-form implementation. The form adapts its tokens, subtle layered borders and 140ms interactions to the current React app, preserving its existing grain and shared navigation/theme systems. It does not migrate to Next.js or change global fonts.

After design approval: run the build/tests again, commit and push to the existing production branch, verify `/api/contact` is a Function, then perform one owner-approved controlled submission using an inbox the owner controls. Check both inquiry and confirmation in the receiving inboxes (including spam), Reply-To values, and Resend delivery records. Confirming API acceptance alone is insufficient to claim actual inbox delivery. Do not retrieve secrets for this check. Production environment changes are not needed for the three configured variables.

References: [Resend idempotency](https://resend.com/docs/dashboard/emails/idempotency-keys), [Vercel request headers](https://vercel.com/docs/headers/request-headers), [Vercel Node.js Functions](https://vercel.com/docs/functions/runtimes/node-js).

## Floating contact interface

The sidebar Contact button now opens `src/components/ContactPopover.tsx` instead of navigating. At desktop sidebar widths (1200px and up), it is an anchored, non-modal 430px panel. Below that breakpoint it uses a native modal bottom sheet with the existing scroll lock and internal native scrolling. The visual viewport is measured for keyboard-sized layouts; the form never changes the current URL or intentionally scrolls the document. Desktop outside clicks, Escape, the close button and Contact toggling dismiss it. Mobile has a backdrop, focus containment and focus return to the visible menu button.

The same `ContactForm` is retained on `/contact`; form IDs are unique when both instances exist. The global popover form stays mounted after first opening, preserving its draft, ticket, pending confirmation, and result across closing/reopening and internal routes for the current document session. It does not save personal data in browser storage. Closing while delivery is pending does not cancel it or move focus back into the hidden form. Full page reloads clear the in-memory draft.

`ContactPopover.css` scopes the floating layout, Figtree, subtle grain, neutral layered borders and pill action. The shared scroll lock now counts owners so overlay handoffs do not prematurely unlock the document. The Resend endpoint, email templates and spam/duplicate protections are unchanged. The owner approved production release of this floating-interface refinement on December 4, 2026. Mobile keyboard checks use emulated reduced viewports; physical iOS/Android keyboard behavior still needs a device review.

## Confirmation email redesign

Run `npm run preview:contact-email`, then open `http://127.0.0.1:4184/`. Other local previews are `/plain-text`, `/headers`, `/long-message` (5,000 characters) and `/escaping-check`. Generated files live under `node_modules/.cache/contact-email-preview/` and are not part of the production build. The preview script uses sample data only, does not read production environment variables, and cannot send email.

The confirmation now uses the approved personal copy, quoted message, publicly accessible profile image, professional signature, verified GitHub link, dynamic copyright year, inline email-safe table layout and an Outlook VML button/image fallback. Sender formatting and confirmation presentation are the only production mail changes. Inquiry destination, sending endpoint, API keys, validation, rate limiting, duplicate protection, floating contact UI and Sent animation are preserved. The development mock sender was updated to the approved professional identity; delivery remains simulated.

Browser previews were checked at 320, 375, 390, 430, 768, 1024 and 1440px in light/dark media settings, including long-message and escaped-content cases. No actual emails were sent for this redesign. Browser previews do not certify Gmail, Outlook or Apple Mail native rendering; an owner-approved delivery/client review remains necessary before claiming those results. The owner approved committing and publishing this redesign on December 4, 2026.
