// Marzipano is loaded on demand, the same way MapLibre is inside BladeMap.jsx. Only the
// Views screen and the floor picker's unit panoramas need it, and it is ~215 kB of
// script that every other page was paying for on first load. The module is fetched once
// and cached by the browser; a second viewer awaits an already-resolved promise.
let pending = null;

export function loadMarzipano() {
  pending ??= import('marzipano').then((mod) => mod.default ?? mod);
  return pending;
}
