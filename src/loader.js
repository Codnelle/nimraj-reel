/* ============================================================================
   The first paint. index.html paints the film's first frame (the slate, held
   up in the palms) before any script runs. As soon as the page behind it is
   ready (the type, and the film's own first frame on its canvas) the cover
   dissolves into that identical frame, so the guest is already on the page,
   with its bar and its Scroll cue, before they touch it. Nothing waits for a
   first scroll, so nothing jumps when they make it.
   ========================================================================== */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function finishLoader(ready) {
  const ld = document.getElementById('ld');
  const html = document.documentElement;
  if (!ld) return;
  if (html.classList.contains('no-ld')) { ld.remove(); return; }
  // never hold a guest on a slow connection: after 3.5 s the page shows whatever is still loading
  await Promise.race([ready, sleep(3500)]);
  // one more frame, so the canvas has painted the first frame under the cover
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  ld.classList.add('ld--out');
  ld.setAttribute('aria-hidden', 'true');
  html.classList.remove('ld-on');
  await sleep(800);
  ld.remove();
}
