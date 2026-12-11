import { useId, useMemo } from 'react';
import wordmarkSrc from '../assets/brand/chambers.svg?raw';
import presconSrc from '../assets/brand/prescon-logo.png';

// The Prescon Chambers mark, as vector. The client supplied it only as raster JPGs, so
// scripts/trace-chambers.py traces the letters (one <path> per letter, holes included)
// and writes the long diagonal slash through the A as its own exact parallelogram
// (<polygon data-chambers-slash>). It is inlined, not an <img>, because the gate and the
// intro animate it: letters draw themselves (stroke-dash, then crossfade to fill), and
// the slash arrives separately — see FullscreenGate.jsx and introSequence in
// TransitionDirector.js.
//
// Every shape shares one fill so the mark reads as one piece. Normally that is flat
// currentColor; `gradient` swaps it for the client's copper gradient (dark at the lower
// left, catching the light towards the upper right — sampled from their copper artwork).

function buildWordmarkMarkup(gradientId) {
  let markup = wordmarkSrc
    .replace(/<svg /, '<svg data-wordmark-svg ')
    .replace(
      /<path /g,
      '<path data-wordmark-path stroke="currentColor" stroke-width="0.75" ' +
        'vector-effect="non-scaling-stroke" fill-opacity="1" stroke-opacity="0" ',
    )
    .replace(/<polygon data-chambers-slash /, '<polygon data-wordmark-slash ');

  if (gradientId) {
    markup = markup.replace(/fill="currentColor"/, `fill="url(#${gradientId})"`).replace(
      /(<svg[^>]*>)/,
      `$1<defs><linearGradient id="${gradientId}" x1="0" y1="1" x2="1" y2="0">` +
        '<stop offset="0%" stop-color="#6b4536" />' +
        '<stop offset="45%" stop-color="#b07658" />' +
        '<stop offset="80%" stop-color="#d69b75" />' +
        '<stop offset="100%" stop-color="#c07e5b" />' +
        '</linearGradient></defs>',
    );
  }

  return markup;
}

export function Wordmark({
  className = '',
  title = 'Prescon Chambers, Worli',
  corner = false,
  gradient = false,
  ...rest
}) {
  const reactId = useId();
  const gradientId = gradient ? `wordmark-gradient-${reactId.replace(/[^a-zA-Z0-9]/g, '')}` : null;
  const markup = useMemo(() => buildWordmarkMarkup(gradientId), [gradientId]);

  return (
    <span
      data-wordmark
      // Set by BrandLockup only. The fixed corner mark never animates — see the
      // comment on it in Landing.jsx — so introSequence (TransitionDirector.js)
      // excludes anything carrying this flag when it picks which [data-wordmark]
      // is "the" lockup to travel from centre stage to its resting position, and
      // which letters and slash are the ones being drawn.
      {...(corner ? { 'data-corner-mark': true } : null)}
      role="img"
      aria-label={title}
      className={`block text-blade-cream ${className}`}
      {...rest}
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}

// The Prescon lockup is a raster, deliberately — see scripts/extract-brand.mjs. Its two
// larger peaks are gradient-filled, and a path-only vector extraction drops them and
// leaves the mark as one peak plus two slivers. This is the client's registered corporate
// mark; it has to be exact. It never animates and never recolours, so a transparent PNG
// costs nothing and guarantees fidelity.
export function PresconLogo({ className = '', title = 'Prescon' }) {
  return (
    <img
      data-prescon-logo
      src={presconSrc}
      alt={title}
      decoding="async"
      className={`block h-auto ${className}`}
    />
  );
}

// The fixed top-right anchor: Prescon lockup, the blade slash, the Prescon Chambers mark.
// Same three elements, same order, everywhere it appears — TopRail (menu/section) and
// any other screen that wants the permanent corner mark rather than a hero placement.
export function BrandLockup({ className = '' }) {
  return (
    <div className={`flex shrink-0 items-center gap-[0.4em] max-sm:gap-[0.16em] ${className}`}>
      {/* clamp()'s own floor (2.1rem) was still too wide once TopRail's nav cluster
          stopped shrinking to make room for it — on a narrow phone the two together
          no longer fit and this mark ran off the right edge instead of MENU/HOME
          clipping. max-sm drops the floor further, since this mark is decorative and
          the nav buttons are the ones that have to stay full size. */}
      <PresconLogo className="w-[clamp(3.4rem,4.6vw,5.8rem)] max-sm:w-[2.1rem]" />
      {/* A single straight copper stroke, standing in for a "/" the way a plain divider
          would, rather than italicised at the blade angle.

          The bar is sized to sit fully inside this span's own height rather than
          overflowing it — a bar that paints outside its box doesn't inflate the box,
          so TopRail's chrome measurement (which sizes --chrome-top off the rail's real
          layout box) never sees the overflow, and every screen below it — Plans' floor
          panel among them — pads for a shorter mark than what actually got painted, so
          it would land right underneath the tail of the bar. --chrome-top is also a
          fixed clamp(), not remeasured off the rail at all, so the mark has to stay
          inside that fixed budget on its own — kept short on purpose, not just
          contained.

          The budget IS --chrome-top, so the bar is sized from it directly. A fixed
          4.4em only matched the band at its 4.4rem ceiling (wide desktops); everywhere
          the clamp sat lower — laptops, tablets, landscape phones — the bar hung past
          the band and into the top of every screen's content. */}
      <span aria-hidden="true" className="mx-[0.3em] flex h-[var(--chrome-top)] items-center max-sm:mx-[0.08em] max-[373px]:hidden">
        <span className="h-[calc(var(--chrome-top)*0.93)] w-[3px] [background:var(--copper-gradient)]" />
      </span>
      {/* Below 373px (the oldest iPhone SE's 320px and the 360px Androids included —
          at exactly 360px the mark still ran 10px off the right edge) even a legible-sized
          wordmark plus the logo and MENU/HOME no longer all fit — shrinking the
          wordmark further than 3.8rem started running into its own letterforms, three
          lines of real type, not a mark that reads fine tiny. Dropped instead: the
          logo + slash alone still say "Prescon" and fit comfortably, and the full
          lockup is one tap away on every other screen in the app. */}
      <Wordmark corner className="w-[clamp(6.4rem,8.8vw,11rem)] max-sm:w-[3.8rem] max-[373px]:hidden" />
    </div>
  );
}
