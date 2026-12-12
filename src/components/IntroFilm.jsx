import { useEffect, useRef, useState } from 'react';
import { Control } from './Primitives';

// The preloader: the client's own logo film — the Prescon mark, then the Chambers
// reveal — played as delivered rather than re-drawn in code. It is a 3D After Effects
// piece and an imitation would not be "the same".
//
// The client supplied each half as a colour render plus an alpha matte. Those are
// composited offline onto the app's own ground (--color-blade-black) and shipped as
// ordinary, silent H.264, because a plain <video> is the one thing every phone plays
// without fuss; a transparent video needs a different codec per browser. Three things
// are done in that composite, all asked for:
//
//   - the Prescon mark is half the size it was rendered at, and the film opens where
//     its yellow peak is first whole in frame (the fly-through before that reads as
//     nothing on a dark ground);
//   - the PRESCON letters keep a chrome gradient after the film's own chrome sweep has
//     passed, where the render drops back to flat grey;
//   - the Chambers half skips the render's first two seconds (the tower assembling out
//     of broken fragments) and drops the soft halo the render puts around the tower:
//     only the lines themselves are kept. The logo is shown in the render's own
//     rose-copper, with no glow, and a highlight is added down the slash.
//
// There are two cuts, and both keep their subject in the middle of the frame so the
// film can be shown `object-fit: cover` (.intro-film in base.css) and fill any screen:
//
//   intro.mp4 / intro-720.mp4   16:9 — the (vertical) Chambers reveal enlarged, centred
//   intro-portrait.mp4          9:16 — Chambers as delivered
//
// Both end on the finished Chambers logo and hold there, with a light sweeping across
// the metal now and then (.intro-shine in base.css). The call to action arrives under
// the logo as it settles; a tap anywhere before that skips to the same place.
const FILMS = {
  wide: { src: '/intro.mp4', end: '/intro-end.jpg' },
  wideSmall: { src: '/intro-720.mp4', end: '/intro-end.jpg' },
  tall: { src: '/intro-portrait.mp4', end: '/intro-end-portrait.jpg' },
};

// Seconds into the film at which the Chambers logo is fully formed.
const LOGO_SET_AT = 16.0;

function pickFilm() {
  if (typeof window === 'undefined') return FILMS.wide;
  if (window.matchMedia('(orientation: portrait)').matches) return FILMS.tall;
  const small = window.matchMedia('(max-width: 900px), (max-height: 500px)').matches;
  return small ? FILMS.wideSmall : FILMS.wide;
}

export function IntroFilm({ visible, label, onEnter, autoEnter = false }) {
  const video = useRef(null);
  // Where the film was when the device was turned, so the other cut picks up there.
  const resume = useRef(null);
  const [film, setFilm] = useState(pickFilm);
  // The logo has settled (or the film was skipped): the call to action is on screen.
  const [ready, setReady] = useState(false);
  // Autoplay refused outright (iOS Low Power Mode, data saver): show the film's last
  // frame instead of an empty screen.
  const [blocked, setBlocked] = useState(false);
  // Skipped with a tap: the final frame is shown as a still at once, over the film.
  // Seeking a video to its last frame is not instant on a slow phone, and until the
  // decoder catches up it would show whatever frame it was on under the button.
  const [skipped, setSkipped] = useState(false);

  // Turning the device swaps the cut. The two share one timeline, so the new one is
  // moved to where the old one was instead of starting over.
  useEffect(() => {
    const mq = window.matchMedia('(orientation: portrait)');
    const onTurn = () => {
      const v = video.current;
      if (v) resume.current = { at: v.currentTime, ended: v.ended };
      setFilm(pickFilm());
    };
    mq.addEventListener('change', onTurn);
    return () => mq.removeEventListener('change', onTurn);
  }, []);

  useEffect(() => {
    const v = video.current;
    if (!v) return undefined;
    const from = resume.current;
    resume.current = null;

    if (!from) {
      // React sets `muted` as a property after insertion; some browsers decide autoplay
      // eligibility before that, so the film is started by hand.
      v.muted = true;
      v.play()?.catch(() => setBlocked(true));
      return undefined;
    }

    const restore = () => {
      // play() on a finished film restarts it; a finished one is parked on its last
      // frame instead.
      if (from.ended) {
        v.currentTime = Math.max(0, v.duration - 0.05);
        return;
      }
      v.currentTime = from.at;
      v.play()?.catch(() => setBlocked(true));
    };
    v.addEventListener('loadedmetadata', restore, { once: true });
    return () => v.removeEventListener('loadedmetadata', restore);
  }, [film.src]);

  const onTime = () => {
    if (!ready && (video.current?.currentTime ?? 0) >= LOGO_SET_AT) setReady(true);
  };

  // A tap on the film itself: jump to the finished logo.
  const skip = (e) => {
    if (ready || e.target.closest('button')) return;
    const v = video.current;
    if (v && Number.isFinite(v.duration)) v.currentTime = Math.max(0, v.duration - 0.05);
    setSkipped(true);
    setReady(true);
  };

  const shown = ready || blocked;

  return (
    <div
      id="gate"
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onClick={skip}
      className="fixed inset-0 z-[200] overflow-hidden bg-blade-black"
      style={{
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? 'auto' : 'none',
        // Quick on the way out: the landing's own mark is waiting underneath, laid over
        // the film's logo (see arrive in TransitionDirector.js). Their PRESCON lines sit
        // a touch apart, so the two should overlap only briefly.
        transition: 'opacity 0.4s cubic-bezier(0.45, 0, 0.25, 1)',
      }}
    >
      <video
        ref={video}
        src={film.src}
        className="intro-film"
        autoPlay
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        aria-hidden="true"
        onTimeUpdate={onTime}
        onEnded={() => {
          setReady(true);
          if (autoEnter) onEnter();
        }}
      />
      {(blocked || skipped) && <img src={film.end} alt="" className="intro-film" />}
      <div className="intro-shine" data-on={shown || undefined} aria-hidden="true" />

      <div className="intro-cta" data-shown={shown || undefined}>
        <Control onClick={onEnter} tabIndex={shown ? 0 : -1}>
          {label}
        </Control>
      </div>
    </div>
  );
}
