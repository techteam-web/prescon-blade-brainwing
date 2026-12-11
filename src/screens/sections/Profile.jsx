import { useLayoutEffect, useRef, useState } from 'react';
import { Screen } from '../../layout/Screen';
import { SectionTitle } from './SectionShell';
import { CONTENT } from '../../data/content';
import { gsap, useGSAP } from '../../gsap/Gsapconfig';
import { useMediaListener } from '../../hooks/useEventListener';

// public/assets/tower/tower-elevation.png — a bare massing elevation, no callouts baked
// in. Its native box is 920×3840; the aspect ratio below keeps the overlay's percentage
// positions meaningful at any render size.
const TOWER_SRC = '/assets/tower/tower-elevation.png';
const TOWER_RATIO = 920 / 3840;

// Percentages down the image where each label's leader line meets it — hand-measured
// against the image's own colour bands (the gold crown cap, and the single copper
// amenity-floor band carrying both 13F and 12F), not derived from real floor-height
// data, so they live here rather than in content.js alongside the client's copy.
//
// 13F and 12F previously pointed at 60% and 72% — well above and below the actual
// copper band, which measures ~63.6%–68.2% of the image (confirmed by sampling the
// PNG's pixels, not eyeballing it). Moved both inside it — spaced enough apart that
// their circle nodes (see `marks.map` below) clear each other rather than touching,
// since a 3-point gap wasn't enough room for two full circles.
const FLOOR_Y = { '41F': 6, '13F': 63, '12F': 70, GL: 87.5 };
const RANGE_Y = { '15F–40F': 36, '1F–11F': 76, '-1F/-3F': 95 };
const SPINE_TOP = FLOOR_Y['41F'];
const SPINE_BOTTOM = FLOOR_Y.GL;

export function Profile() {
  const c = CONTENT.profile;
  const root = useRef(null);
  const imgWrapRef = useRef(null);

  // The leader column's height used to be a flat 92%/62%/92% of the row per
  // breakpoint — tuned by eye against whatever the image happened to render at when
  // that number was picked. `object-contain` on a tall, narrow tower image
  // (aspect ~0.24) is width-constrained on a phone's cramped column, so its real
  // pixel height there is far shorter than the row's own h-full — the leader
  // column stayed at the old, taller span and drifted away from the artwork. This
  // measures the image wrapper's own box and derives the same width-constrained
  // height object-contain would use, so the spine always spans the actual tower,
  // not a guess of it.
  const [leaderHeight, setLeaderHeight] = useState(null);

  // Landscape phones (the same max-height: 480px band as the `short:` variant) have
  // well under 300px for the whole tower. Seven marks cannot stand a circle's height
  // apart in the bottom third of that, so there the leader carries the four named
  // floors only — the plain floor ranges are what the list opposite doesn't need.
  // Tablets and desktops (md, not short) draw the larger 2.1em circles, which need
  // a wider minimum gap than a phone's 1.5em ones.
  const [short, setShort] = useState(false);
  const [wide, setWide] = useState(false);
  useMediaListener('(max-height: 480px)', (m) => setShort(m));
  useMediaListener('(min-width: 768px)', (m) => setWide(m));

  useLayoutEffect(() => {
    const el = imgWrapRef.current;
    if (!el) return;
    const measure = () => {
      const { width, height } = el.getBoundingClientRect();
      if (!width || !height) return;
      const visibleImgHeight = Math.min(height, width / TOWER_RATIO);
      setLeaderHeight(visibleImgHeight * 0.92);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const marks = [
    ...c.floors.map((f) => ({ ...f, y: FLOOR_Y[f.level], kind: 'floor' })),
    ...(short ? [] : c.ranges.map((r) => ({ ...r, y: RANGE_Y[r.code], kind: 'range' }))),
  ].sort((a, b) => a.y - b.y);

  // 12F and 13F share one narrow copper band on the real elevation (see the FLOOR_Y
  // comment above) — at the shrunk mobile leaderHeight, that band is only a few
  // pixels tall, well under a mark's own circle. Once the real pixel height is
  // known, nudge marks down just enough to clear the one before them; the spine
  // below then spans between the first and last nudged position instead of the
  // untouched 41F/GL percentages, so it still reaches every circle.
  const MIN_MARK_GAP = wide && !short ? 36 : 26;
  const markPositions = leaderHeight
    ? marks.reduce((acc, m) => {
        const raw = (m.y / 100) * leaderHeight;
        const prev = acc.length ? acc[acc.length - 1].py : -Infinity;
        acc.push({ ...m, py: Math.max(raw, prev + MIN_MARK_GAP) });
        return acc;
      }, [])
    : marks;

  // Same rise-and-fade arrival every default-layout screen uses (see Group.jsx) for the
  // text column. The tower's own callouts get a second idea layered on top: the spine
  // draws downward first — a rule reveal, same technique as `data-profile-rule` — and
  // the floor circles pop in behind it, each roughly where the line has just reached, so
  // it reads as the connector being drawn rather than everything simply fading in at once.
  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const lines = el.querySelectorAll('[data-line] > *');
      const rises = el.querySelectorAll('[data-rise]');
      const rule = el.querySelector('[data-profile-rule]');
      const spine = el.querySelector('[data-spine]');
      const marksEl = el.querySelectorAll('[data-mark]');
      const nodes = el.querySelectorAll('[data-mark-node]');

      gsap.set(lines, { y: 44, autoAlpha: 0 });
      gsap.set(rises, { y: 32, autoAlpha: 0 });
      gsap.set(rule, { scaleX: 0, transformOrigin: 'left center' });
      gsap.set(spine, { scaleY: 0, transformOrigin: 'top center' });
      gsap.set(marksEl, { x: -14, autoAlpha: 0 });
      gsap.set(nodes, { scale: 0, autoAlpha: 0, transformOrigin: 'center center' });

      gsap
        .timeline({ defaults: { overwrite: 'auto' } })
        .to(lines, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.1, ease: 'power2.out' }, 0.1)
        .to(rule, { scaleX: 1, duration: 0.9, ease: 'power2.out' }, 0.5)
        .to(rises, { y: 0, autoAlpha: 1, duration: 1.2, stagger: 0.09, ease: 'power2.out' }, 0.55)
        .to(spine, { scaleY: 1, duration: 1.1, ease: 'power2.inOut' }, 0.85)
        .to(marksEl, { x: 0, autoAlpha: 1, duration: 0.7, stagger: 0.09, ease: 'power2.out' }, 1.0)
        .to(nodes, { scale: 1, autoAlpha: 1, duration: 0.55, stagger: 0.09, ease: 'back.out(2.4)' }, 1.05);
    },
    { scope: root },
  );

  return (
    <Screen id="profile">
      {/* A soft copper glow behind the tower, the same radial language Menu.jsx uses —
          without it the screen is flat ambient wash and nothing else, which read as
          bare next to every other section's backdrop. */}
      <div
        aria-hidden="true"
        data-overflow-ok
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(ellipse 55% 65% at 78% 45%, rgb(154 96 70 / 0.32) 0%, rgb(127 80 58 / 0.2) 32%, rgb(var(--scrim-rgb) / 0) 68%)',
        }}
      />

      {/* Not SplitLayout: its mobile fallback drops `visual` behind the text as a
          faint, stretched 20%-opacity ghost — wrong for this tower, which is real
          content (the thing the floor list opposite describes) and very tall and
          narrow (aspect ratio ~0.24), so stretching it to a full-bleed box distorted
          it badly. Kept side by side at every width instead, the same idea as desktop:
          the tower's own tall-narrow shape actually suits a phone's tall-narrow
          viewport better than most images do. Tower left, text right — the column
          ratio narrows the tower's share on mobile (38%) since the floor list needs
          the width more there than the desktop layout's wider stat lines do; both
          widen back out at md. */}
      <div
        ref={root}
        className="grid h-full min-h-0 w-full grid-cols-[48fr_52fr] gap-[3%] md:grid-cols-[52fr_48fr] md:gap-[4%]"
      >
        <div data-rise className="relative min-h-0 min-w-0 overflow-hidden">
          <div className="flex h-full items-center justify-start gap-[0.7em] pl-[clamp(0.3rem,min(2vw,3.556vh),4.5rem)] lg:gap-[1.1em] lg:pl-[clamp(1rem,min(4vw,7.111vh),4.5rem)]">
            {/* h-full w-full plus object-contain on the <img>, not a hand-tuned
                aspect-ratio box — the browser fits both the column's width and the
                row's height at once, so no breakpoint (this now includes mobile) needs
                its own guessed percentage to avoid clipping or overflow. */}
            <div ref={imgWrapRef} className="relative h-full w-full">
              <img
                src={TOWER_SRC}
                alt="Prescon Chambers — massing elevation, floor zones marked"
                decoding="async"
                className="h-full w-full object-contain"
              />
            </div>

            {/* The leader column: a single spine connecting the four named floors, a
                circle at each one carrying its code — the reference slide's composition
                — plus the plain floor-range labels ticked off the same line, without
                tracing the building's own uneven isometric edge for every connector.
                Same composition at every width now, just narrower on a phone — the
                node circles and labels shrink further there (max-md below) and the
                labels wrap onto a second line rather than disappearing outright. From
                md up they sit on one line, in a column wide enough for the longest
                ("-1F/-3F Services & Parking") — an ellipsis there hid the very names
                this column exists to show. */}
            <div
              className="relative w-[6em] shrink-0 md:w-[12em] lg:w-[13em] short:w-[9.5em]"
              style={{ height: leaderHeight ? `${leaderHeight}px` : '92%' }}
            >
              {/* Centred under the node column below, so the line runs through every
                  circle's middle rather than its own left edge. */}
              <span
                data-spine
                aria-hidden="true"
                className="absolute left-[0.75em] w-px bg-blade-cream/25 md:left-[1.2em] short:left-[0.75em]"
                style={
                  leaderHeight
                    ? {
                        top: `${markPositions[0].py}px`,
                        height: `${markPositions[markPositions.length - 1].py - markPositions[0].py}px`,
                      }
                    : { top: `${SPINE_TOP}%`, height: `${SPINE_BOTTOM - SPINE_TOP}%` }
                }
              />

              {markPositions.map((m) => {
                const isFloor = m.kind === 'floor';
                return (
                  <div
                    key={isFloor ? m.level : m.code}
                    data-mark
                    className="absolute left-0 flex items-center gap-[0.4em] md:gap-[0.7em] short:gap-[0.4em]"
                    style={{ top: leaderHeight ? `${m.py}px` : `${m.y}%`, transform: 'translateY(-50%)' }}
                  >
                    {/* A fixed-width slot, floor or range mark alike, so both share the
                        same centre line as the spine above instead of each drifting to
                        its own natural flex width. */}
                    <span className="flex h-[1.5em] w-[1.5em] shrink-0 items-center justify-center md:h-[2.1em] md:w-[2.1em] short:h-[1.5em] short:w-[1.5em]">
                      {isFloor ? (
                        <span
                          data-mark-node
                          className={`relative z-10 flex h-full w-full items-center justify-center rounded-full border bg-blade-black text-[0.5rem] font-bold tabular-nums md:text-[0.6rem] short:text-[0.5rem] ${
                            m.level === '41F'
                              ? 'border-blade-cream text-blade-cream'
                              : 'border-blade-copper text-blade-copper'
                          }`}
                        >
                          {m.level}
                        </span>
                      ) : (
                        <span aria-hidden="true" className="h-px w-[0.9em] bg-blade-cream/25" />
                      )}
                    </span>
                    {isFloor ? (
                      <span className="min-w-0 text-[0.56rem] leading-[1.15] text-blade-cream/85 md:whitespace-nowrap md:text-caption">
                        {m.label}
                      </span>
                    ) : (
                      <span className="flex min-w-0 flex-col gap-[0.05em] md:flex-row md:items-baseline md:gap-[0.4em]">
                        <span className="shrink-0 whitespace-nowrap text-[0.55rem] tabular-nums text-blade-cream/45 md:text-[0.625rem]">
                          {m.code}
                        </span>
                        <span className="min-w-0 text-[0.55rem] leading-[1.15] text-blade-cream/45 md:whitespace-nowrap md:text-[0.625rem]">
                          {m.label}
                        </span>
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="relative flex min-h-0 min-w-0 flex-col justify-center overflow-hidden">
          <div className="flex min-h-0 flex-col justify-center gap-[min(2.2em,2.6vh)] max-[320px]:gap-[0.7em]">
            <SectionTitle id="profile" />

            {/* On a landscape phone the two headline lines run on as one (inline-block,
                so the rise animation's transform still applies), at the phone size. */}
            <div className="flex flex-col gap-[0.6em] short:block">
              {c.headline.map((l, i) => (
                <span key={l} data-line className="block short:inline-block">
                  <span className="block text-headline uppercase text-blade-cream max-md:text-subhead short:text-subhead">
                    {l}
                    {i < c.headline.length - 1 ? <span className="hidden short:inline">&nbsp;</span> : null}
                  </span>
                </span>
              ))}
              <span data-profile-rule aria-hidden="true" className="mt-[0.3em] block h-px w-[32%] bg-blade-copper short:mt-[0.5em]" />
            </div>

            <p data-rise className="max-w-[54ch] text-body text-blade-cream/80 max-md:text-caption short:text-caption max-[320px]:text-[0.7rem] max-[320px]:leading-[1.35]">
              {c.body}
            </p>

            {/* Two by two on a landscape phone: four stacked rows were the one thing that
                pushed this column past the screen's height there. */}
            <ul data-rise className="flex flex-col pt-[min(0.6em,1vh)] short:grid short:grid-cols-2 short:gap-x-[1.2em]">
              {c.floors.map((f) => (
                <li
                  key={f.level}
                  className="flex min-w-0 items-baseline gap-[0.9em] border-t border-blade-ink py-[min(1.1em,1.7vh)] first:border-t-0 max-md:gap-[0.5em] max-[320px]:py-[0.45em] short:gap-[0.5em] short:py-[0.4em] short:[&:nth-child(2)]:border-t-0"
                >
                  <span className="flex shrink-0 items-baseline">
                    <span aria-hidden="true" className="skew-blade mr-[0.35em] inline-block h-[0.85em] w-px bg-blade-copper/50" />
                    <span
                      className={`text-stat font-bold tabular-nums short:text-[1.15rem] max-[320px]:text-[1.2rem] ${
                        f.level === '41F' ? 'text-blade-cream' : 'text-blade-copper'
                      }`}
                    >
                      {f.level}
                    </span>
                    <span aria-hidden="true" className="skew-blade ml-[0.35em] inline-block h-[0.85em] w-px bg-blade-copper/50" />
                  </span>
                  <span className="shrink-0 text-caption tabular-nums text-blade-cream/55 max-md:hidden short:hidden">{f.height}</span>
                  <span aria-hidden="true" className="shrink-0 text-blade-cream/35 max-md:hidden short:hidden">
                    –
                  </span>
                  <span className="min-w-0 text-body font-medium leading-[1.2] text-blade-cream max-md:text-caption short:text-caption">
                    {f.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Screen>
  );
}
