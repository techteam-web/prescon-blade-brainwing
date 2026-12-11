// The slash grows along its own line, top to bottom: the bottom edge starts at the top
// edge and slides down the slope. Animating the polygon's points (rather than scaleY)
// keeps the angle exact the whole way. Returns a setter taking progress 0..1.
export function slashGrower(poly) {
  if (!poly) return () => {};
  // The full shape is cached on first use, so a run that was killed half-way (leaving
  // the polygon short) never becomes the next run's idea of "full".
  if (!poly.dataset.full) poly.dataset.full = poly.getAttribute('points');
  const pts = poly.dataset.full
    .trim()
    .split(/\s+/)
    .map((p) => p.split(',').map(Number));
  const [tl, tr, br, bl] = pts;
  const lerp = (a, b, t) => a + (b - a) * t;
  return (t) => {
    const r = [lerp(tr[0], br[0], t), lerp(tr[1], br[1], t)];
    const l = [lerp(tl[0], bl[0], t), lerp(tl[1], bl[1], t)];
    poly.setAttribute('points', [tl, tr, r, l].map((p) => p.join(',')).join(' '));
  };
}
