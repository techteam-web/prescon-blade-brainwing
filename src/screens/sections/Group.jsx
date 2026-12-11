import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Screen } from '../../layout/Screen';
import { SectionTitle } from './SectionShell';
import { CountUp } from '../../components/Primitives';
import { PresconLogo } from '../../components/Wordmark';
import { CONTENT } from '../../data/content';
import { getRender } from '../../data/renders';
import { gsap, useGSAP, Observer, SplitText, prefersReducedMotion, E, durationScale } from '../../gsap/Gsapconfig';
import { ArrowIcon } from '../../components/Icons';

// The one screen in the deck that is about the developer rather than the building.
// Keeps its blurred backdrop (group-01) so it doesn't sit flat next to the render-backed
// sections around it.
//
// Two halves cut by the blade: on the left every piece of copy — title, headline in the
// copper gradient, body, three gradient figures under a copper rule, four facts; on the
// right one framed print, the frame itself in the same copper gradient as the headline,
// lit from behind. Between them a single hairline at the blade angle, the app's one
// diagonal. The wheel or a swipe over the frame changes the print inside it — no plate,
// no counter, no arrows; the frame never moves and the page never scrolls (LAW 1). Until the client supplies images
// (CONTENT.group.images) the frame holds the Prescon mark on dark. The prints are the
// client's Prescon Group photographs (scripts/ingest-group.mjs).

// Type here is sized off min(vw, vh) — vw × 16/9 in vh, so a 16:9 screen is
// unchanged: sized off width alone, a 3440×1440 ultrawide set the copy for a screen
// far taller than it is and the left column ran off the top.

const BACKDROP = getRender('group-01');

// The headline's copper, as text. background-clip:text needs the colour itself cleared.
const COPPER_TEXT = {
  backgroundImage: 'var(--copper-gradient)',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
};

// The same copper with a travelling light laid over it — the landing CTA's own idea (a
// light that crosses the frame so the control is never quite still), here crossing the
// headline. The sheen layer is 2.5× the text's width and parked off its left edge; the
// arrival timeline below slides --sheen-x as the words are cut open, then every few
// seconds after. The band and its sizing are the same as the .shimmer-text utility
// (base.css), so this word and every other [data-shimmer] line catch one light alike.
//
// The word is also masked by a soft edge leaning at the blade angle (90° + the lean),
// driven by --wipe: the same cut the page transitions make, here uncovering the copper
// from left to right with the light riding just behind the edge. With no --wipe set
// (reduced motion, or before the script runs) the mask sits past the right end and the
// word is simply there.
const WIPE_MASK = 'linear-gradient(calc(90deg + var(--blade-angle)), #000 calc(var(--wipe, 130%) - 14%), transparent var(--wipe, 130%))';
// The cream word's shimmer: cream glyphs with a copper light crossing them — the copper
// lines get the opposite, a pale light over copper.
const CREAM_SHIMMER = {
  '--shimmer-base': 'linear-gradient(var(--color-blade-cream), var(--color-blade-cream))',
  '--shimmer-light': 'rgb(222 160 104)',
};
// The figures' light: a band about as wide as the figure itself (see the loop below).
const FIGURE_SHIMMER = { '--shimmer-band': '22%', '--sheen-x': '125%' };
const COPPER_PLAIN = {
  '--shimmer-base': 'linear-gradient(var(--color-blade-copper), var(--color-blade-copper))',
};

const COPPER_SHEEN = {
  ...COPPER_TEXT,
  backgroundImage:
    'linear-gradient(100deg, transparent 40%, var(--shimmer-light, rgb(255 248 236)) 50%, transparent 60%), var(--copper-gradient)',
  backgroundSize: '250% 100%, 100% 100%',
  backgroundPosition: 'var(--sheen-x, -150%) 0, 0 0',
  backgroundRepeat: 'no-repeat',
  WebkitMaskImage: WIPE_MASK,
  maskImage: WIPE_MASK,
};

export function Group() {
  const c = CONTENT.group;
  const root = useRef(null);

  // Split once: a stat with a `to` is a figure worth counting up, everything else is a
  // fact worth stating plainly — a numbers row and a facts list below it.
  const numericStats = c.stats.filter((s) => s.to != null);
  const factStats = c.stats.filter((s) => s.to == null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const lines = el.querySelectorAll('[data-line] > *');
      const rises = el.querySelectorAll('[data-rise]');
      const rules = el.querySelectorAll('[data-group-rule]');
      const blade = el.querySelector('[data-group-blade]');
      const frame = el.querySelector('[data-group-frame]');
      const plain = el.querySelectorAll('[data-group-word]:not([data-group-sheen])');
      const sheen = el.querySelector('[data-group-sheen]');
      const reduced = prefersReducedMotion();

      gsap.set(lines, { y: 44, autoAlpha: 0 });
      gsap.set(rises, { y: 32, autoAlpha: 0 });
      gsap.set(rules, { scaleX: 0, transformOrigin: 'left center' });
      gsap.set(blade, { scaleY: 0, transformOrigin: 'top center' });
      gsap.set(frame, { autoAlpha: 0, scale: 0.96 });

      // The cream word is written in, letter by letter, the way the gate writes the
      // mark: each glyph rises out of a soft blur and sharpens as it lands. Split only
      // here — the director never touches this headline (it carries no
      // [data-headline]), so nothing else fights over these nodes. Reverted on cleanup,
      // or the wrapper spans would stay in the DOM. The copper word is NOT split: the
      // gradient is clipped to its text, and glyph spans that move and fade each paint
      // in their own layer, which a parent's background-clip:text cannot see. It is cut
      // open by the blade-angle mask instead (see WIPE_MASK), the light on its edge.
      let split = null;
      let chars = [];
      if (!reduced && plain.length) {
        split = new SplitText(plain, { type: 'chars', charsClass: 'inline-block' });
        chars = split.chars;
        gsap.set(chars, { y: '0.35em', autoAlpha: 0, filter: 'blur(6px)' });
        // The word box carries the rise from `lines` above; the glyphs do their own.
        gsap.set(plain, { y: 0, autoAlpha: 1 });
      }
      if (!reduced && sheen) {
        gsap.set(sheen, { y: 0, autoAlpha: 1, '--wipe': '-20%', '--sheen-x': '-150%' });
      }

      const tl = gsap
        .timeline({ defaults: { overwrite: 'auto' } })
        .to(lines, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.1, ease: 'power2.out' }, 0.1)
        .to(rules, { scaleX: 1, duration: 0.9, stagger: 0.15, ease: 'power2.out' }, 0.5)
        .to(blade, { scaleY: 1, duration: 1.2, ease: 'power3.inOut' }, 0.3)
        .to(frame, { autoAlpha: 1, scale: 1, duration: 1.3, ease: 'power2.out' }, 0.7)
        .to(rises, { y: 0, autoAlpha: 1, duration: 1.2, stagger: 0.09, ease: 'power2.out' }, 0.55);

      if (chars.length) {
        tl.to(
          chars,
          {
            y: 0,
            autoAlpha: 1,
            filter: 'blur(0px)',
            duration: 0.9,
            stagger: 0.035,
            ease: 'power3.out',
            // Once the letters have landed the split is undone and the word takes the
            // shimmer. Not before: .shimmer-text clears the glyph fill, which the letter
            // spans would inherit while the clipped background, blind to their own
            // layers, could not paint them.
            onComplete: () => {
              split.revert();
              plain.forEach((w) => w.classList.add('shimmer-text'));
            },
          },
          0.25,
        );
      }

      // The copper word is cut open left to right as the cream letters land, the light
      // crossing with the edge.
      if (!reduced && sheen) {
        tl.to(sheen, { '--wipe': '130%', duration: 1.5, ease: 'power2.inOut' }, 0.55).to(
          sheen,
          { '--sheen-x': '150%', duration: 1.5, ease: 'power2.inOut' },
          0.62,
        );
      }

      // Then the shimmer: one light that runs down the copy — the eyebrow, BEYOND, THE
      // ORDINARY, then 23, 5,000+, 5.85M+ — each line catching it a beat after the one
      // above, left to right (--sheen-x 110% → -10% carries the band from just off the
      // left edge to just off the right). It starts once the arrival has finished and
      // comes round on the buttons' own rhythm (EnterPortal in Primitives.jsx: a 1.5s
      // pass, then 2.6s still) — an occasional catch of light, not a loading shimmer.
      // On the figures it is the numbers alone (23, 5000+, 5.85M+) that catch it, never
      // their labels or the block around them. immediateRender off: the copper word's
      // arrival pass above is still to run on the same property.
      //
      // The figures are short and set light, so a band half their width crossed them
      // too fast to see. They get a broad band (--shimmer-band 22%, about 1.1× the
      // figure's width) and a slower pass; with the band that wide the travel has to
      // start and end further out (125% → -25%) for it to begin and finish off the
      // glyphs.
      const lit = el.querySelectorAll('[data-shimmer]:not([data-shimmer-figure])');
      const figures = el.querySelectorAll('[data-shimmer-figure]');
      if (!reduced && (lit.length || figures.length)) {
        const loop = gsap.timeline({ repeat: -1, repeatDelay: 2.6, delay: 3.4 });
        if (lit.length) {
          loop.fromTo(
            lit,
            { '--sheen-x': '110%' },
            { '--sheen-x': '-10%', duration: 1.5, stagger: 0.14, ease: 'power2.inOut', immediateRender: false },
            0,
          );
        }
        if (figures.length) {
          loop.fromTo(
            figures,
            { '--sheen-x': '125%' },
            { '--sheen-x': '-25%', duration: 2.2, stagger: 0.18, ease: 'power1.inOut', immediateRender: false },
            lit.length * 0.14,
          );
        }
      }

      return () => {
        split?.revert();
        plain.forEach((w) => w.classList.remove('shimmer-text'));
      };
    },
    { scope: root },
  );

  return (
    <Screen id="group">
      {/* The backdrop sits behind everything, inside the screen's own padding box so it
          bleeds to the edges — same structure as Features.jsx's backdrop layer. */}
      {BACKDROP && (
        <div aria-hidden="true" data-overflow-ok className="pointer-events-none absolute inset-0 -z-10">
          <img
            src={BACKDROP.src}
            srcSet={BACKDROP.srcSet}
            sizes="100vw"
            alt=""
            decoding="async"
            loading="eager"
            className="h-full w-full scale-105 object-cover object-center blur-[5px] max-md:object-[50%_30%]"
          />
          <div className="absolute inset-0 z-[5] bg-blade-black/60" />
          <div
            className="absolute inset-0 z-[5]"
            style={{
              background:
                'linear-gradient(180deg, rgb(var(--scrim-rgb) / 0.6) 0%, transparent 17%, transparent 80%, rgb(var(--scrim-rgb) / 0.62) 100%)',
            }}
          />
          <div className="sheen-soft absolute inset-0 z-[5]" />
        </div>
      )}

      <div
        ref={root}
        className="grid h-full min-h-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-[2%] phone:grid-cols-1 phone:grid-rows-[auto_minmax(0,1fr)] phone:gap-y-[1.2em] phone:pt-[clamp(0.4rem,2vh,1.4rem)] tablet:grid-cols-1 tablet:grid-rows-[auto_minmax(0,1fr)] tablet:gap-y-[2.2em] short:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] short:gap-x-[5%]"
      >
        {/* LEFT — every piece of copy. */}
        <div className="flex min-h-0 flex-col justify-center gap-[min(2em,3.2vh)] phone:gap-[0.9em] phone-sm:gap-[0.7em] tablet:gap-[1.3em] short:gap-[0.5em] low:gap-[0.9em]">
          <div className="flex flex-col gap-[0.5em]">
            <SectionTitle id="group" />
            <span data-group-rule aria-hidden="true" className="block h-px w-[3.4rem] bg-blade-copper" />
          </div>

          <div className="flex flex-col gap-[0.55em]">
            <span data-line className="block short:hidden phone-sm:hidden">
              <span className="flex items-center gap-[0.8em] text-[clamp(0.7rem,min(0.75vw,1.333vh),1rem)] uppercase tracking-[0.42em] text-blade-copper">
                {/* The mark's own slash, not a flat dash: a short hairline leaning at the
                    blade angle, the way the "/" in the wordmark does. */}
                <span aria-hidden="true" className="skew-blade block h-[1.1em] w-px bg-blade-copper/80" />
                <span data-shimmer className="shimmer-text" style={COPPER_PLAIN}>
                  {c.eyebrow}
                </span>
              </span>
            </span>
            {c.headline.map((l) => {
              // Presentational split only — `l` itself is untouched, still the verbatim
              // "BEYOND THE ORDINARY." string; this just sets the first word in cream and
              // the rest in the copper gradient, the way the client's slide does.
              const [first, ...rest] = l.split(' ');
              const restStr = rest.join(' ');
              return (
                <span key={l} data-line className="block">
                  {/* No shadow on this word: once it shimmers its fill is a clipped
                      background, which a text-shadow paints over and a drop-shadow
                      filter mutes. w-fit on every [data-shimmer] line: the light is
                      sized to the box, so the box has to be the word, not the column. */}
                  <span
                    data-group-word
                    data-shimmer
                    className="block w-fit text-[clamp(2.2rem,min(3.3vw,5.867vh),5rem)] font-light uppercase leading-[1.02] tracking-[0.01em] text-blade-cream phone:text-[1.75rem] phone-sm:text-[1.5rem] tablet:text-[3rem] short:inline short:text-[1.15rem]"
                    style={CREAM_SHIMMER}
                  >
                    {first}
                  </span>{' '}
                  {restStr && (
                    <span
                      data-group-word
                      data-group-sheen
                      data-shimmer
                      className="block w-fit text-[clamp(2.2rem,min(3.3vw,5.867vh),5rem)] font-normal uppercase leading-[1.02] tracking-[0.01em] phone:text-[1.75rem] phone-sm:text-[1.5rem] tablet:text-[3rem] short:inline short:text-[1.15rem]"
                      style={COPPER_SHEEN}
                    >
                      {restStr}
                    </span>
                  )}
                </span>
              );
            })}
          </div>

          <p
            data-rise
            className="max-w-[50ch] text-[clamp(0.95rem,min(1.05vw,1.867vh),1.55rem)] leading-[1.7] text-blade-cream/80 [text-shadow:0_1px_10px_rgb(0_0_0_/_0.4)] phone:text-caption phone:leading-snug tablet:max-w-[60ch] phone-sm:text-[0.72rem] short:max-w-none short:text-[0.64rem] short:leading-[1.38] low:leading-[1.5]"
          >
            {c.body}
          </p>

          {/* The figures — large, light, in the headline's copper — on a copper rule. */}
          <div data-rise className="flex flex-col gap-[1.1em] phone:gap-[0.6em] short:gap-[0.4em]">
            <span data-group-rule aria-hidden="true" className="block h-px w-full bg-gradient-to-r from-blade-copper via-blade-copper/50 to-transparent" />
            {/* Between the figures, the app's one diagonal again: a hairline at the blade
                angle, the same divider Features draws between its columns. */}
            <ul className="grid grid-cols-3 gap-x-[1.5em] max-sm:gap-x-[0.7em]">
              {numericStats.map((s, i) => (
                <li key={s.id} className="relative flex min-w-0 flex-col gap-[0.35em]">
                  {i > 0 && (
                    <span
                      aria-hidden="true"
                      className="skew-blade absolute -left-[0.75em] top-[0.1em] h-[85%] w-px bg-gradient-to-b from-blade-copper/60 to-transparent max-sm:-left-[0.35em]"
                    />
                  )}
                  <span data-shimmer data-shimmer-figure style={FIGURE_SHIMMER} className="shimmer-text flex w-fit items-baseline gap-[0.1em] text-[clamp(2rem,min(2.9vw,5.156vh),4.4rem)] font-light leading-none tabular-nums phone:text-stat tablet:text-[2.6rem] short:text-[1.15rem]">
                    <CountUp to={s.to} decimals={s.decimals} />
                    <span className="text-[0.45em]">{s.suffix}</span>
                  </span>
                  <span className="text-[clamp(0.65rem,min(0.7vw,1.244vh),0.95rem)] uppercase leading-snug tracking-[0.16em] text-blade-cream/60 max-sm:text-[0.55rem] max-sm:tracking-[0.08em] short:text-[0.5rem] short:tracking-[0.08em]">
                    {s.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <ul data-rise className="grid grid-cols-2 gap-x-[1.6em] gap-y-[0.6em] phone:hidden short:hidden low:hidden">
            {factStats.map((s) => (
              <li key={s.id} className="flex items-start gap-[0.7em]">
                <span aria-hidden="true" className="mt-[0.55em] h-[5px] w-[5px] shrink-0 skew-blade bg-blade-copper" />
                <span className="text-[clamp(0.72rem,min(0.78vw,1.387vh),1.05rem)] leading-snug text-blade-cream/65">{s.label}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* THE BLADE — one hairline at the app's one angle, cutting the page in two. Its
            column is exactly as wide as the lean of a 34vh line at that angle (tan 24.12°
            × 34vh ≈ 15vh), so the stroke stays in the gap and never crosses the copy. */}
        <div aria-hidden="true" className="flex h-full w-[15vh] items-center justify-center phone:hidden tablet:hidden short:hidden">
          <span
            data-group-blade
            className="skew-blade block h-[34vh] w-px bg-gradient-to-b from-transparent via-blade-copper/80 to-transparent"
          />
        </div>

        {/* RIGHT — the framed print. */}
        <div data-rise className="flex h-full min-h-0 items-center justify-center py-[4vh] [container-type:size] phone:items-center phone:py-0 phone:pb-[0.6rem] tablet:items-start tablet:py-0 tablet:pb-[3.6rem] short:pb-[2.6rem] short:pt-[1.4rem]">
          <ImageFrame images={c.images} />
        </div>
      </div>
    </Screen>
  );
}

const GROUP_PLACEHOLDER_COUNT = 4;
const SWEEP = 1.05; // the blade crossing — same as Amenities — and the lock that guards it
// What the print is drawn at: the full column on a stacked layout, otherwise the frame's
// own cap (84vh) or about half the screen, whichever is smaller.
const PRINT_SIZES = '(max-width: 1023.98px) 92vw, min(84vh, 46vw)';

// One print in one frame. The frame is the headline's copper gradient — a 3px band with
// a black mat inside it — lit from behind by a soft copper glow so it reads as the lit
// object on the wall. The frame never moves.
//
// Each photograph is shown whole (object-contain): the client's images run from 1.5:1
// to nearly 2:1, plus one portrait, and cropping them to the 3:2 opening cut buildings
// off. Whatever the photograph leaves of the opening is filled by its own 24px LQIP,
// blurred, darkened and saturated — Amenities' device: the picture's own light spilling
// past its edges rather than black bars.
//
// A change is Amenities' blade reveal, scaled to the frame: a mask leaning at the blade
// angle sweeps across with a copper hairline on its edge, the next print already behind
// it, while the outgoing one settles back. Arrows and a counter under the frame say
// there is more to see; the wheel, a swipe and the arrow keys still work too.
function ImageFrame({ images }) {
  const slides = useMemo(
    () =>
      images.length
        ? images
        : Array.from({ length: GROUP_PLACEHOLDER_COUNT }, (_, i) => ({ placeholder: true, id: `placeholder-${i}` })),
    [images],
  );
  const total = slides.length;
  const [view, setView] = useState({ index: 0, prev: null, dir: 1, token: 0 });
  const { index, prev, dir, token } = view;
  const wall = useRef(null);
  const busy = useRef(false);

  const go = useCallback(
    (delta) => {
      if (busy.current || !delta || total < 2) return;
      busy.current = true;
      setView((v) => ({
        index: (v.index + delta + total) % total, // wraps both ways
        prev: v.index,
        dir: delta > 0 ? 1 : -1,
        token: v.token + 1,
      }));
    },
    [total],
  );

  // Keep the neighbours decoded: a sweep that has to wait on a decode is the one stall
  // the compositor cannot absorb.
  useEffect(() => {
    for (const step of [1, -1]) {
      const next = slides[(index + step + total) % total];
      if (!next || next.placeholder) continue;
      const img = new Image();
      img.sizes = PRINT_SIZES;
      if (next.srcSet) img.srcset = next.srcSet;
      img.src = next.src;
      img.decode?.().catch(() => {});
    }
  }, [index, slides, total]);

  // The blade sweep. Transform and opacity only, so it runs on the compositor.
  useGSAP(
    () => {
      const el = wall.current;
      if (!el || token === 0) return;
      const mask = el.querySelector('[data-frame-mask]');
      const incoming = el.querySelector('[data-frame-slot="in"] [data-frame-sharp]');
      const outgoing = el.querySelector('[data-frame-slot="out"]');
      if (!mask) return;

      if (prefersReducedMotion()) {
        busy.current = false;
        setView((v) => (v.prev === null ? v : { ...v, prev: null }));
        return;
      }

      const d = SWEEP * durationScale();
      gsap.set(mask, { '--reveal': dir > 0 ? 120 : -120 });
      if (incoming) gsap.set(incoming, { scale: 1.06, xPercent: dir > 0 ? 1.6 : -1.6 });

      const tl = gsap.timeline({
        onComplete: () => {
          busy.current = false;
          setView((v) => (v.prev === null ? v : { ...v, prev: null }));
        },
      });
      tl.to(mask, { '--reveal': 0, duration: d, ease: E.out }, 0);
      if (incoming) tl.to(incoming, { scale: 1, xPercent: 0, duration: d * 1.35, ease: E.out }, 0);
      if (outgoing) {
        tl.to(outgoing, { scale: 0.975, xPercent: dir > 0 ? -1.4 : 1.4, duration: d * 1.1, ease: E.out }, 0).to(
          outgoing,
          { autoAlpha: 0, duration: d * 0.5, ease: E.in },
          d * 0.55,
        );
      }
      return () => {
        tl.kill();
        busy.current = false;
      };
    },
    { dependencies: [token], scope: wall },
  );

  useGSAP(
    () => {
      const target = wall.current?.querySelector('[data-frame-print]');
      if (!target) return;
      const o = Observer.create({
        target,
        type: 'wheel,touch,pointer',
        wheelSpeed: 1,
        tolerance: 10,
        dragMinimum: 24,
        lockAxis: true,
        preventDefault: true,
        allowClicks: true,
        onDown: () => go(1),
        onUp: () => go(-1),
        onLeft: () => go(1),
        onRight: () => go(-1),
      });
      return () => o.kill();
    },
    { dependencies: [go], scope: wall },
  );

  const slot = (i, role) => {
    const s = slides[i];
    return (
      <div
        key={s.id ?? i}
        data-frame-slot={role}
        data-overflow-ok
        className={`absolute inset-0 overflow-hidden bg-blade-black-2 ${role === 'in' ? 'z-[3]' : 'z-[2]'}`}
      >
        {s.placeholder ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-[1.2em]">
            <PresconLogo className="w-[clamp(2.6rem,12cqw,7rem)] opacity-40 grayscale" />
            <span className="text-[clamp(0.5rem,2.2cqw,1rem)] uppercase tracking-[0.3em] text-blade-cream/35">Image coming soon</span>
          </div>
        ) : (
          <>
            {s.lqip && (
              <img
                data-overflow-ok
                src={s.lqip}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full scale-[1.14] object-cover blur-[18px] brightness-[0.45] saturate-[1.6]"
              />
            )}
            <img
              data-frame-sharp
              src={s.src}
              srcSet={s.srcSet}
              sizes={PRINT_SIZES}
              alt={s.alt ?? ''}
              decoding="async"
              className="absolute inset-0 h-full w-full object-contain"
            />
          </>
        )}
      </div>
    );
  };

  return (
    <div
      ref={wall}
      data-group-frame
      // Sized by the space its column actually has (the column is a size container):
      // the widest 3:2 print whose frame — and the arrow row under it — fits both the
      // column's width and its height, capped at 84vh wide on big screens. The frame's
      // own padding and mat add about 0.7 × width + 10px of height, hence
      // (height − 12px − the arrow row) × 1.42.
      className="flex flex-col gap-[0.9em] outline-none"
      style={{ width: 'min(100cqw, calc((100cqh - 12px - 2.8em) * 1.42), 84vh)' }}
      role="region"
      aria-roledescription="carousel"
      aria-label="Prescon projects"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(1);
        else if (e.key === 'ArrowLeft') go(-1);
        else return;
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <div className="relative w-full">
        {/* Backlight — the glow a lit print throws on the wall around it. */}
        <span
          aria-hidden="true"
          data-overflow-ok
          className="pointer-events-none absolute -inset-[10%]"
          style={{ background: 'radial-gradient(60% 60% at 50% 50%, rgb(202 142 91 / 0.22), transparent 70%)' }}
        />
        {/* Frame */}
        <div
          className="relative p-[3px] shadow-[0_30px_80px_rgb(0_0_0/0.6),0_0_40px_rgb(202_142_91/0.18)]"
          style={{ background: 'var(--copper-gradient)' }}
        >
          {/* Mat */}
          <div className="bg-blade-black p-[1.6%]">
            {/* A size container, so the blade mask below can size its lean and its
                travel in cq units against this opening rather than the viewport. */}
            <div
              data-frame-print
              data-overflow-ok
              className="relative aspect-[3/2] w-full overflow-hidden bg-blade-black-2 [container-type:size]"
              style={{ touchAction: 'none' }}
            >
              {prev !== null && prev !== index && slot(prev, 'out')}
              <div data-frame-mask data-overflow-ok className="blade-reveal blade-reveal--frame z-[4]">
                <span aria-hidden="true" className={`blade-wipe-edge ${dir > 0 ? 'left-0' : 'right-0'}`} />
                <div className="blade-reveal-inner">{slot(index, 'in')}</div>
              </div>
              {/* Glass */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[5]"
                style={{ background: 'linear-gradient(165deg, rgb(240 231 211 / 0.08) 0%, transparent 42%)' }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Under the frame, right-aligned: the counter and the two arrows — Amenities'
          own controls, so the visitor sees at once that the frame holds more. */}
      {total > 1 && (
        <div className="flex items-center justify-end gap-[1.2em] text-[clamp(0.7rem,min(0.75vw,1.333vh),1rem)]">
          <span className="whitespace-nowrap tabular-nums tracking-[0.3em] text-blade-cream/75 phone-sm:hidden">
            {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
          <button type="button" onClick={() => go(-1)} aria-label="Previous image" className="group/n p-[0.3em] text-blade-cream">
            <ArrowIcon size="1.6em" className="rotate-180 transition-transform duration-300 ease-out group-hover/n:-translate-x-[5px]" />
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Next image" className="group/n p-[0.3em] text-blade-cream">
            <ArrowIcon size="1.6em" className="transition-transform duration-300 ease-out group-hover/n:translate-x-[5px]" />
          </button>
        </div>
      )}
      <span className="sr-only" aria-live="polite">{`Image ${index + 1} of ${total}`}</span>
    </div>
  );
}
