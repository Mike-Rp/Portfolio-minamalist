/**
 * Devug animated product showcase.
 *
 * Self-contained: depends only on React (18+). All styles are inline, so it drops into any
 * portfolio (Vite, Next.js, Astro islands) without Tailwind or the Devug app code.
 * Pass real screenshots through `screens`; the stage renders at 1920×1080 and scales to fit.
 */
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

export type ShowcaseScreens = {
  home?: string
  board?: string
  changelog?: string
  bugs?: string
  vault?: string
  mobileHome?: string
  mobileBoard?: string
  /** Element crops used as floating panels in the hero scene. */
  stats?: string
  activity?: string
}

export const SHOWCASE_DURATION = 26
const W = 1920
const H = 1080
const BG = '#050506'
const ACCENT = '#0A84FF'
const LABEL2 = 'rgba(235,235,245,0.62)'
const LABEL3 = 'rgba(235,235,245,0.32)'
const SANS = "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif"
const MONO = "'JetBrains Mono', 'SF Mono', ui-monospace, Menlo, monospace"

/* ---------------- Brand (geometry copied from the app's LogoMark / Wordmark) ---------------- */

/** The Devug "v" glyph path, drawn in a 14×20 box. */
export const GLYPH_PATH = 'M2.2 1.4V9.2L7 18.6L11.8 6.2'

export function BrandMark({ size = 64, shadow = true }: { size?: number; shadow?: boolean }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-label="Devug" role="img"
      style={{ display: 'block', flexShrink: 0, filter: shadow ? `drop-shadow(0 ${size * 0.08}px ${size * 0.2}px rgba(10,132,255,0.45))` : undefined }}>
      <defs>
        <linearGradient id={`g${id}`} x1="20" y1="0" x2="44" y2="64" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2E95FF" /><stop offset="1" stopColor="#0A6CE0" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="17.92" fill={`url(#g${id})`} />
      <rect x="0.5" y="0.5" width="63" height="63" rx="17.42" stroke="white" strokeOpacity="0.18" />
      <path d={GLYPH_PATH} transform="translate(19.46 14.08) scale(1.792)" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="44.8" y="28.16" width="4" height="19.2" rx="1" fill="white" fillOpacity="0.85" />
    </svg>
  )
}

export function BrandWordmark({ size = 64, color = '#fff' }: { size?: number; color?: string }) {
  return (
    <span aria-label="Devug" style={{ display: 'inline-flex', alignItems: 'baseline', fontFamily: SANS, fontWeight: 600, fontSize: size, letterSpacing: '-0.035em', lineHeight: 1, color }}>
      De
      <svg viewBox="0 0 14 20" fill="none" aria-hidden style={{ height: '0.76em', width: '0.532em', flexShrink: 0, margin: '0 0.04em', transform: 'translateY(0.02em)' }}>
        <path d={GLYPH_PATH} stroke="currentColor" strokeWidth="2.9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      ug
    </span>
  )
}

/* ---------------- Device frames ---------------- */

function Screen({ src, ratio, radius, alt }: { src?: string; ratio: number; radius: number; alt: string }) {
  return (
    <div style={{ position: 'relative', width: '100%', paddingTop: `${ratio * 100}%`, borderRadius: radius, overflow: 'hidden', background: '#0c0c0f' }}>
      {src
        ? <img src={src} alt={alt} width={ratio > 1 ? 780 : 2880} height={Math.round((ratio > 1 ? 780 : 2880) * ratio)} draggable={false} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
        : <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg,#141418,#0b0b0e)' }} />}
    </div>
  )
}

/** Minimal browser window: traffic lights + address pill. Screen ratio 1440×900. */
export function BrowserFrame({ src, width, url = 'devug.app', style, alt = 'Devug desktop app' }: { src?: string; width: number; url?: string; style?: CSSProperties; alt?: string }) {
  const bar = Math.max(18, Math.round(width * 0.028))
  const r = Math.max(8, width * 0.011)
  return (
    <div style={{ width, borderRadius: r, overflow: 'hidden', background: '#16161a', boxShadow: `0 ${width * 0.04}px ${width * 0.09}px -${width * 0.02}px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.09)`, ...style }}>
      <div style={{ height: bar, display: 'flex', alignItems: 'center', gap: bar * 0.3, padding: `0 ${bar * 0.55}px`, background: '#1b1b20', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <span key={c} style={{ width: bar * 0.32, height: bar * 0.32, borderRadius: '50%', background: c, opacity: 0.9 }} />)}
        <span style={{ margin: '0 auto', height: bar * 0.56, minWidth: width * 0.22, padding: `0 ${bar * 0.5}px`, borderRadius: bar, background: 'rgba(255,255,255,0.06)', color: LABEL3, fontFamily: MONO, fontSize: bar * 0.36, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{url}</span>
        <span style={{ width: bar * 1.6 }} />
      </div>
      <Screen src={src} ratio={900 / 1440} radius={0} alt={alt} />
    </div>
  )
}

/** Phone with a thin bezel, status bar and island. The app screenshot (390×844) sits below the status bar. */
export function PhoneFrame({ src, width, style, alt = 'Devug mobile app' }: { src?: string; width: number; style?: CSSProperties; alt?: string }) {
  const pad = width * 0.034
  const r = width * 0.17
  const inner = width - pad * 2
  const status = inner * 0.12
  return (
    <div style={{ width, padding: pad, borderRadius: r, background: '#0b0b0d', boxShadow: `0 ${width * 0.1}px ${width * 0.22}px -${width * 0.04}px rgba(0,0,0,0.85), 0 0 0 ${Math.max(1, width * 0.006)}px rgba(255,255,255,0.14), inset 0 0 0 ${Math.max(1, width * 0.004)}px rgba(255,255,255,0.05)`, position: 'relative', ...style }}>
      <div style={{ borderRadius: r - pad, overflow: 'hidden', background: BG }}>
        <div style={{ height: status, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `0 ${inner * 0.09}px`, fontFamily: SANS, fontWeight: 600, fontSize: inner * 0.04, color: '#fff' }}>
          <span>9:41</span>
          <span style={{ display: 'flex', gap: inner * 0.012, alignItems: 'flex-end' }}>
            {[0.35, 0.55, 0.75, 1].map((h) => <span key={h} style={{ width: inner * 0.008, height: inner * 0.03 * h, borderRadius: 1, background: '#fff' }} />)}
            <span style={{ marginLeft: inner * 0.02, width: inner * 0.06, height: inner * 0.028, borderRadius: inner * 0.008, border: `${Math.max(1, inner * 0.003)}px solid rgba(255,255,255,0.6)`, padding: 1 }}><span style={{ display: 'block', width: '75%', height: '100%', background: '#fff', borderRadius: 1 }} /></span>
          </span>
        </div>
        <Screen src={src} ratio={844 / 390} radius={0} alt={alt} />
      </div>
      <span style={{ position: 'absolute', top: pad + width * 0.03, left: '50%', transform: 'translateX(-50%)', width: width * 0.28, height: width * 0.075, borderRadius: width, background: '#000' }} />
    </div>
  )
}

/* ---------------- Timeline helpers ---------------- */

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const lerp = (a: number, b: number, p: number) => a + (b - a) * p
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3)
const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
/** Opacity window: fades in over `fi` after `a`, out over `fo` before `b`. */
const vis = (t: number, a: number, b: number, fi = 0.7, fo = 0.7) => Math.min(easeOut(prog(t, a, a + fi)), 1 - ease(prog(t, b - fo, b)))
const float = (t: number, speed = 0.8, amp = 8, phase = 0) => Math.sin(t * speed + phase) * amp

function Abs({ children, style }: { children: ReactNode; style: CSSProperties }) {
  return <div style={{ position: 'absolute', ...style }}>{children}</div>
}

function Caption({ t, a, b, kicker, title, body, x = 128, y = 820, align = 'left', width = 760 }: {
  t: number; a: number; b: number; kicker: string; title: string; body?: string; x?: number; y?: number; align?: 'left' | 'center'; width?: number
}) {
  const o = vis(t, a, b, 0.6, 0.5)
  const p = easeOut(prog(t, a, a + 0.8))
  return (
    <Abs style={{ left: align === 'center' ? (W - width) / 2 : x, top: y, width, textAlign: align, opacity: o, transform: `translateY(${lerp(18, 0, p)}px)` }}>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontFamily: MONO, fontSize: 18, letterSpacing: '0.14em', textTransform: 'uppercase', color: ACCENT }}>
        <span style={{ width: 8, height: 8, background: ACCENT, borderRadius: 2 }} />{kicker}
      </div>
      <div style={{ marginTop: 16, fontFamily: SANS, fontSize: 52, fontWeight: 600, letterSpacing: '-0.025em', lineHeight: 1.1, color: '#fff' }}>{title}</div>
      {body && <div style={{ marginTop: 14, fontFamily: SANS, fontSize: 26, lineHeight: 1.4, color: LABEL2 }}>{body}</div>}
    </Abs>
  )
}

/* ---------------- Scenes ---------------- */

function Intro({ t }: { t: number }) {
  const o = vis(t, 0, 4, 0.5, 0.7)
  const pm = easeOut(prog(t, 0.1, 1.3))
  const out = ease(prog(t, 3.3, 4))
  return (
    <Abs style={{ inset: 0, opacity: o, transform: `scale(${lerp(1, 1.08, out)})` }}>
      <Abs style={{ left: W / 2 - 360, top: 420 - 360, width: 720, height: 720, borderRadius: '50%', background: 'radial-gradient(circle, rgba(10,132,255,0.32), transparent 62%)', opacity: lerp(0, 1, pm) * (0.85 + 0.15 * Math.sin(t * 2)) }}>{null}</Abs>
      <Abs style={{ left: W / 2 - 80, top: 340, transform: `scale(${lerp(0.6, 1, pm)})`, opacity: pm }}><BrandMark size={160} /></Abs>
      <Abs style={{ left: 0, right: 0, top: 560, textAlign: 'center', opacity: easeOut(prog(t, 0.8, 1.8)), transform: `translateY(${lerp(24, 0, easeOut(prog(t, 0.8, 1.8)))}px)` }}>
        <BrandWordmark size={124} />
      </Abs>
      <Abs style={{ left: 0, right: 0, top: 730, textAlign: 'center', fontFamily: SANS, fontSize: 34, color: LABEL2, opacity: easeOut(prog(t, 1.6, 2.6)) }}>
        Plan, fix and ship. The changelog writes itself.
      </Abs>
    </Abs>
  )
}

function Hero({ t, s }: { t: number; s: ShowcaseScreens }) {
  const a = 3.6, b = 9.2
  if (t < a - 0.1 || t > b + 0.1) return null
  const o = vis(t, a, b, 0.8, 0.8)
  const p = ease(prog(t, a, a + 1.8))
  const zoom = ease(prog(t, b - 1, b))
  const fw = 1360
  const panel = (t0: number) => easeOut(prog(t, t0, t0 + 1))
  return (
    <Abs style={{ inset: 0, opacity: o, perspective: 2400 }}>
      <Abs style={{ left: (W - fw) / 2, top: lerp(420, 120, p) + float(t, 0.7, 5), transform: `rotateX(${lerp(30, 7, p)}deg) scale(${lerp(0.86, 1, p) * lerp(1, 1.2, zoom)})`, transformOrigin: '50% 30%',
        WebkitMaskImage: 'linear-gradient(to bottom, #000 62%, transparent 92%)', maskImage: 'linear-gradient(to bottom, #000 62%, transparent 92%)' }}>
        <BrowserFrame src={s.home} width={fw} url="devug.app/home" />
      </Abs>
      {s.stats && (
        <Abs style={{ left: 120, top: 520 + float(t, 0.9, 8, 1), width: 820, opacity: panel(a + 1.6) * (1 - zoom), transform: `translateY(${lerp(60, 0, panel(a + 1.6))}px) scale(${lerp(0.94, 1, panel(a + 1.6))})` }}>
          <img src={s.stats} width={2236} height={360} alt="" style={{ width: '100%', display: 'block', borderRadius: 18, boxShadow: '0 40px 80px -20px rgba(0,0,0,0.85), 0 0 0 1px rgba(255,255,255,0.1)' }} />
        </Abs>
      )}
      {s.activity && (
        <Abs style={{ left: 1330, top: 250 + float(t, 0.75, 9, 2), width: 470, opacity: panel(a + 2.1) * (1 - zoom), transform: `translateY(${lerp(60, 0, panel(a + 2.1))}px) scale(${lerp(0.94, 1, panel(a + 2.1))})` }}>
          <img src={s.activity} width={760} height={1072} alt="" style={{ width: '100%', display: 'block', borderRadius: 18, boxShadow: '0 40px 80px -20px rgba(0,0,0,0.85), 0 0 0 1px rgba(255,255,255,0.1)' }} />
        </Abs>
      )}
      <Caption t={t} a={a + 1.8} b={b - 0.4} kicker="Home" title="A live snapshot of your team's work." y={850} />
    </Abs>
  )
}

function BoardScene({ t, s }: { t: number; s: ShowcaseScreens }) {
  const a = 8.8, b = 13.8
  if (t < a - 0.1 || t > b + 0.1) return null
  const o = vis(t, a, b, 0.7, 0.7)
  const p = ease(prog(t, a, a + 1.6))
  const z = ease(prog(t, a + 1.9, a + 3.9))
  const fw = 1360
  return (
    <Abs style={{ inset: 0, opacity: o, perspective: 2400 }}>
      <Abs style={{ left: (W - fw) / 2 + 120, top: 110, transform: `translateX(${lerp(280, 0, p)}px) rotateY(${lerp(-24, -7, p)}deg) rotateX(5deg) scale(${lerp(1, 1.5, z)})`, transformOrigin: '34% 36%',
        WebkitMaskImage: 'linear-gradient(to bottom, #000 66%, transparent 94%)', maskImage: 'linear-gradient(to bottom, #000 66%, transparent 94%)' }}>
        <BrowserFrame src={s.board} width={fw} url="devug.app/board" />
      </Abs>
      <Caption t={t} a={a + 0.9} b={b - 0.3} kicker="Board" title="Every task by stage." body="Tick the circle when it's done. Filters, views and drag and drop." y={780} />
    </Abs>
  )
}

function MobileScene({ t, s }: { t: number; s: ShowcaseScreens }) {
  const a = 13.4, b = 18.4
  if (t < a - 0.1 || t > b + 0.1) return null
  const o = vis(t, a, b, 0.7, 0.7)
  const pa = ease(prog(t, a, a + 1.6))
  const pb = ease(prog(t, a + 0.35, a + 1.95))
  return (
    <Abs style={{ inset: 0, opacity: o, perspective: 2000 }}>
      <Abs style={{ left: 980, top: 110 + lerp(560, 0, pa) + float(t, 0.8, 10), transform: `rotate(${lerp(-12, -5, pa)}deg) rotateY(${lerp(18, 8, pa)}deg)` }}>
        <PhoneFrame src={s.mobileHome} width={380} />
      </Abs>
      <Abs style={{ left: 1400, top: 150 + lerp(620, 0, pb) + float(t, 0.8, 10, 1.6), transform: `rotate(${lerp(12, 5, pb)}deg) rotateY(${lerp(-18, -8, pb)}deg)` }}>
        <PhoneFrame src={s.mobileBoard} width={380} />
      </Abs>
      <Caption t={t} a={a + 0.6} b={b - 0.3} kicker="Mobile" title="The whole workspace in your pocket." body="Post a daily update in 30 seconds: finished, working on, blocked." y={400} width={700} />
    </Abs>
  )
}

const FEATURES = [
  { key: 'changelog', title: 'Changelog', line: 'Written from your commits', url: 'devug.app/changelog' },
  { key: 'bugs', title: 'Bugs', line: 'Closed by a fix: commit', url: 'devug.app/bugs' },
  { key: 'vault', title: 'Prompt Vault', line: 'Prompts your team reuses', url: 'devug.app/vault' },
] as const

function FeaturesScene({ t, s }: { t: number; s: ShowcaseScreens }) {
  const a = 18, b = 22.8
  if (t < a - 0.1 || t > b + 0.1) return null
  const o = vis(t, a, b, 0.6, 0.7)
  const out = ease(prog(t, b - 0.8, b))
  const fw = 540
  return (
    <Abs style={{ inset: 0, opacity: o, perspective: 2200, transform: `scale(${lerp(1, 0.92, out)})` }}>
      <Abs style={{ left: 0, right: 0, top: 150, textAlign: 'center', opacity: easeOut(prog(t, a, a + 0.8)) }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontFamily: MONO, fontSize: 18, letterSpacing: '0.14em', textTransform: 'uppercase', color: ACCENT }}>
          <span style={{ width: 8, height: 8, background: ACCENT, borderRadius: 2 }} />Connected to GitHub
        </div>
        <div style={{ marginTop: 16, fontFamily: SANS, fontSize: 52, fontWeight: 600, letterSpacing: '-0.025em', color: '#fff' }}>Ship, and the paperwork does itself.</div>
      </Abs>
      {FEATURES.map((f, i) => {
        const p = ease(prog(t, a + 0.3 + i * 0.25, a + 1.7 + i * 0.25))
        const side = i - 1
        const x = W / 2 + side * 600 - fw / 2
        return (
          <Abs key={f.key} style={{ left: x, top: 380 + float(t, 0.7, 6, i), width: fw, opacity: p, transform: `translateY(${lerp(120, 0, p)}px) rotateY(${lerp(-side * 40, -side * 14, p)}deg) translateZ(${side === 0 ? 60 : 0}px)` }}>
            <BrowserFrame src={s[f.key]} width={fw} url={f.url} />
            <div style={{ marginTop: 30, textAlign: 'center' }}>
              <div style={{ fontFamily: SANS, fontSize: 32, fontWeight: 600, color: '#fff', letterSpacing: '-0.02em' }}>{f.title}</div>
              <div style={{ marginTop: 6, fontFamily: SANS, fontSize: 22, color: LABEL2 }}>{f.line}</div>
            </div>
          </Abs>
        )
      })}
    </Abs>
  )
}

function Closing({ t }: { t: number }) {
  const a = 22.4, b = SHOWCASE_DURATION
  if (t < a - 0.1) return null
  const o = vis(t, a, b, 1, 0.8)
  const p = easeOut(prog(t, a, a + 1.2))
  return (
    <Abs style={{ inset: 0, opacity: o }}>
      <Abs style={{ left: W / 2 - 420, top: 470 - 420, width: 840, height: 840, borderRadius: '50%', background: 'radial-gradient(circle, rgba(10,132,255,0.24), transparent 60%)' }}>{null}</Abs>
      <Abs style={{ left: W / 2 - 60, top: 300, transform: `scale(${lerp(0.8, 1, p)})` }}><BrandMark size={120} /></Abs>
      <Abs style={{ left: 0, right: 0, top: 470, textAlign: 'center', transform: `translateY(${lerp(16, 0, p)}px)` }}><BrandWordmark size={104} /></Abs>
      <Abs style={{ left: 0, right: 0, top: 616, textAlign: 'center', fontFamily: SANS, fontSize: 34, color: LABEL2, opacity: easeOut(prog(t, a + 0.5, a + 1.5)) }}>A GitHub-connected workspace for small dev teams.</Abs>
      <Abs style={{ left: 0, right: 0, top: 712, textAlign: 'center', fontFamily: MONO, fontSize: 18, letterSpacing: '0.14em', textTransform: 'uppercase', color: LABEL3, opacity: easeOut(prog(t, a + 0.9, a + 1.9)) }}>
        Board · Bugs · Changelog · Daily updates · Prompt Vault
      </Abs>
    </Abs>
  )
}

/** The 1920×1080 stage at time `t` (seconds). Exported so a single frame can be rendered or captured. */
export function ShowcaseStage({ t, screens }: { t: number; screens: ShowcaseScreens }) {
  // Background glow drifts between scenes.
  const gx = 50 + Math.sin(t * 0.25) * 22
  const gy = 70 + Math.cos(t * 0.2) * 14
  return (
    <div style={{ position: 'relative', width: W, height: H, overflow: 'hidden', background: BG, fontFamily: SANS, color: '#fff' }}>
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(900px 600px at ${gx}% ${gy}%, rgba(10,132,255,0.16), transparent 70%)` }} />
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)', backgroundSize: '96px 96px',
        WebkitMaskImage: 'radial-gradient(ellipse at center, #000 30%, transparent 75%)', maskImage: 'radial-gradient(ellipse at center, #000 30%, transparent 75%)' }} />
      <Intro t={t} />
      <Hero t={t} s={screens} />
      <BoardScene t={t} s={screens} />
      <MobileScene t={t} s={screens} />
      <FeaturesScene t={t} s={screens} />
      <Closing t={t} />
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', boxShadow: 'inset 0 0 220px 40px rgba(0,0,0,0.75)' }} />
    </div>
  )
}

/* ---------------- Player ---------------- */

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

function Icon({ d }: { d: string }) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
}
const ICON_PLAY = 'M7 4.5v15l12-7.5z'
const ICON_PAUSE = 'M8 5v14M16 5v14'
const ICON_REPLAY = 'M3 12a9 9 0 1 0 3-6.7M3 4v5h5'

export type ShowcaseHandle = { t: number }

export function Showcase({ screens, autoPlay = true, loop = true, controls = true, startAt = 0, onTime, style }: {
  screens: ShowcaseScreens; autoPlay?: boolean; loop?: boolean; controls?: boolean; startAt?: number
  /** Called every frame with the current time (seconds). */
  onTime?: (t: number) => void
  style?: CSSProperties
}) {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.5)
  const [t, setT] = useState(startAt)
  const [playing, setPlaying] = useState(autoPlay)
  const tRef = useRef(startAt)

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    setScale(el.getBoundingClientRect().width / W)
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / W))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!playing) return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      let next = tRef.current + dt
      if (next >= SHOWCASE_DURATION) {
        if (loop) next -= SHOWCASE_DURATION
        else { next = SHOWCASE_DURATION; setPlaying(false) }
      }
      tRef.current = next
      setT(next)
      onTime?.(next)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing, loop, onTime])

  const seek = useCallback((s: number) => { tRef.current = clamp(s, 0, SHOWCASE_DURATION); setT(tRef.current); onTime?.(tRef.current) }, [onTime])
  const toggle = () => { if (!playing && tRef.current >= SHOWCASE_DURATION) seek(0); setPlaying((p) => !p) }
  const replay = () => { seek(0); setPlaying(true) }

  const btn: CSSProperties = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, borderRadius: 999, border: 0, background: 'rgba(255,255,255,0.1)', color: '#fff', cursor: 'pointer' }
  return (
    <div style={{ width: '100%', ...style }}>
      <div ref={box} style={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', overflow: 'hidden', borderRadius: 16, background: BG }}
        onKeyDown={(e) => { if (e.key === ' ') { e.preventDefault(); toggle() } }} tabIndex={0} role="region" aria-label="Devug animated presentation">
        <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
          <ShowcaseStage t={t} screens={screens} />
        </div>
      </div>
      {controls && (
        <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 10, fontFamily: SANS, color: LABEL2, fontSize: 13 }}>
          <button type="button" onClick={toggle} style={btn} aria-label={playing ? 'Pause' : 'Play'}><Icon d={playing ? ICON_PAUSE : ICON_PLAY} /></button>
          <button type="button" onClick={replay} style={btn} aria-label="Replay"><Icon d={ICON_REPLAY} /></button>
          <div role="slider" aria-label="Seek" aria-valuemin={0} aria-valuemax={SHOWCASE_DURATION} aria-valuenow={Math.round(t)} tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'ArrowRight') seek(t + 1); if (e.key === 'ArrowLeft') seek(t - 1) }}
            onPointerDown={(e) => { const r = e.currentTarget.getBoundingClientRect(); seek(((e.clientX - r.left) / r.width) * SHOWCASE_DURATION) }}
            style={{ position: 'relative', flex: 1, height: 20, cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
            <div style={{ width: '100%', height: 4, borderRadius: 4, background: 'rgba(255,255,255,0.12)', overflow: 'hidden' }}>
              <div style={{ width: `${(t / SHOWCASE_DURATION) * 100}%`, height: '100%', background: ACCENT }} />
            </div>
          </div>
          <span style={{ fontFamily: MONO, fontVariantNumeric: 'tabular-nums', minWidth: 84, textAlign: 'right' }}>{fmt(t)} / {fmt(SHOWCASE_DURATION)}</span>
        </div>
      )}
    </div>
  )
}
