import { RERA } from '../data/content';
import { useApp } from '../app/appContext';

// MahaRERA registration, pinned bottom-right on every screen except the preloader gate:
// the label on one line, the number on the next, larger. It lives inside #frozen-layer
// (see App.jsx) so it freezes and blurs with the app when the gate comes back, and it
// sits below the blade curtain (z-90) so page cuts still sweep over it. Non-interactive:
// it must never eat a click meant for a screen beneath.
//
// Placed the way TopRail is: a full-viewport layer padded by --screen-margin. Padding
// percentages resolve against the WIDTH on every side, so the note sits exactly as far
// from the bottom edge as the rail sits from the top. A plain `bottom: 4.5%` resolves
// against the height instead, which on a tall phone lifted the note out of the bottom
// chrome band (--chrome-bottom, sized for this note) and onto screen content.
export function ReraNote() {
  const { stage } = useApp();
  const hidden = stage === 'gate';

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[60] flex items-end justify-end"
      style={{ padding: 'var(--screen-margin)' }}
    >
      <p
        data-rera-note
        className="flex flex-col items-end text-right text-blade-cream/85 [text-shadow:0_0_8px_rgb(0_0_0/0.9)]"
        style={{ opacity: hidden ? 0 : 1, transition: 'opacity 0.45s ease' }}
      >
        <span className="text-[clamp(0.35rem,0.425vw,0.525rem)] leading-tight tracking-wide max-sm:text-[0.3rem]">
          {RERA.label}
        </span>
        <span className="text-[clamp(0.475rem,0.625vw,0.8rem)] font-medium leading-tight tracking-[0.06em] max-sm:text-[0.4rem]">
          {RERA.number}
        </span>
      </p>
    </div>
  );
}
