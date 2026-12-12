import { useEffect, useState } from 'react';
import { Control } from './Primitives';
import { IntroFilm } from './IntroFilm';
import { CloseIcon } from './Icons';
import { GATE } from '../data/content';
import { useApp } from '../app/appContext';
import { INITIAL_TARGET } from '../app/routes';
import { useFullscreen } from '../hooks/useFullscreen';

// The gate is a SIBLING of the frozen layer, never a descendant: `filter` creates a
// containing block for fixed descendants, so a blur on an ancestor would blur the gate
// along with the app it is supposed to sit above.
//
// Its fades are CSS transitions rather than GSAP tweens, so it stays visible and
// interactive even while every GSAP animation in the app is paused.
//
// Two faces, one look:
//   - first visit: the logo film (IntroFilm.jsx), ending on the Chambers logo with the
//     call to action under it;
//   - fullscreen exited later: that same final frame, still, with "return to
//     fullscreen" in the same place — so leaving and coming back reads as one screen.

export function FullscreenGate() {
  const { stage, goToLanding, navigate: go, setPaused } = useApp();

  const { mode, request, showNote, dismissNote } = useFullscreen({
    onPause: () => setPaused(true),
    onResume: () => setPaused(false),
  });

  const first = stage === 'gate';
  const open = mode === 'prompt';

  // The film stays mounted for a beat after the stage moves on, so it fades out as
  // itself rather than swapping to the still mid-fade.
  const [film, setFilm] = useState(true);
  useEffect(() => {
    if (first) return undefined;
    const id = setTimeout(() => setFilm(false), 1100);
    return () => clearTimeout(id);
  }, [first]);

  const onEnter = async () => {
    await request();
    if (!first) return; // a later grant just returns to where we were
    // Honour a deep link: someone who opened /location asked for the map, not the
    // landing.
    const t = INITIAL_TARGET;
    if (t && t.stage !== 'landing') go(t.section ? t.section : { stage: t.stage });
    else goToLanding();
  };

  if (film) {
    // Without a fullscreen API there is nothing to ask for, so the film hands over to
    // the site by itself when it ends; the control is there for anyone in a hurry.
    const plain = mode === 'fallback';
    return (
      <IntroFilm
        visible={first}
        label={plain ? GATE.enterPlain : GATE.enter}
        onEnter={onEnter}
        autoEnter={plain}
      />
    );
  }

  if (mode === 'fallback') {
    if (first) {
      // The API is unavailable. Do not trap the user behind an unsatisfiable prompt —
      // fall through to a locked 100dvh layout immediately, on the requested page.
      queueMicrotask(() => {
        const t = INITIAL_TARGET;
        if (t && t.stage !== 'landing') go(t.section ? t.section : { stage: t.stage });
        else goToLanding();
      });
    }
    return showNote ? (
      <div className="glass fixed bottom-[var(--screen-margin)] left-1/2 z-[200] flex -translate-x-1/2 items-center gap-[1.2em] px-[1.4em] py-[0.8em]">
        <span className="text-caption text-blade-cream/85">{GATE.unsupported}</span>
        <button
          type="button"
          onClick={dismissNote}
          aria-label="Dismiss"
          className="text-blade-copper"
        >
          <CloseIcon size="1.1em" />
        </button>
      </div>
    ) : null;
  }

  return (
    <div
      id="gate"
      role="dialog"
      aria-modal="true"
      aria-label={GATE.resume}
      className="fixed inset-0 z-[200] overflow-hidden bg-blade-black"
      style={{
        opacity: open ? 1 : 0,
        pointerEvents: open ? 'auto' : 'none',
        transition: 'opacity 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <picture>
        <source media="(orientation: portrait)" srcSet="/intro-end-portrait.jpg" />
        <img src="/intro-end.jpg" alt="" className="intro-film" />
      </picture>
      <div className="intro-shine" data-on={open || undefined} aria-hidden="true" />
      <div className="intro-cta" data-shown={open || undefined}>
        <Control onClick={onEnter} tabIndex={open ? 0 : -1}>
          {GATE.resume}
        </Control>
      </div>
    </div>
  );
}
