/* ============================================================================
   Scene 1, the slate (markup and motion live inline in index.html so they
   paint first). The slate rises in front of the palms and the stick opens and
   holds. Once the page is ready it waits for the guest: their first scroll
   claps it shut, "Action", the slate is carried out of frame to the right, and
   the set it stood on is the film's first frame.
   ========================================================================== */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function finishLoader(ready) {
  const ld = document.getElementById('ld');
  const html = document.documentElement;
  if (!ld) return;
  if (html.classList.contains('no-ld')) { ld.remove(); return; }
  // the slate holds, open, until the guest scrolls: their scroll (or a swipe, a click, or
  // the keys that scroll a page) calls the clap. Listen from the start, so a guest who
  // scrolls while it is still loading is not asked twice.
  const scrolled = new Promise((go) => {
    const KEYS = ['ArrowDown', 'PageDown', 'End', ' ', 'Spacebar', 'Enter'];
    const types = ['wheel', 'touchmove', 'pointerdown', 'keydown'];
    const fire = (e) => {
      if (e.type === 'keydown' && !KEYS.includes(e.key)) return;
      if (e.type === 'wheel' && e.deltaY <= 0) return;
      types.forEach((ty) => removeEventListener(ty, fire, true));
      go();
    };
    types.forEach((ty) => addEventListener(ty, fire, { capture: true, passive: true }));
  });
  // wait for the clapper to finish opening (and the page to be ready)
  const open = document.getAnimations?.().find((a) => a.animationName === 'ld-open');
  // and hold it open a beat, so the clap reads as a clap
  // never hold a guest on a slow connection: after 3.5 s the slate is ready whatever is still loading
  await Promise.all([Promise.race([ready, sleep(3500)]), (open ? Promise.race([open.finished.catch(() => {}), sleep(2600)]) : sleep(1700)).then(() => sleep(450))]);
  // the page stays still behind the slate (Lenis starts with the page, after this script)
  const lenis = window.REEL?.lenis;
  lenis?.stop();
  ld.classList.add('ld--ready');
  ld.setAttribute('aria-label', 'The slate. Scroll to begin');
  await scrolled;
  ld.classList.add('ld--clap');
  // the clap, and a beat for it to land, before the crew takes the slate away
  await sleep(650);
  ld.classList.add('ld--go');
  await sleep(800);
  ld.classList.add('ld--out');
  html.classList.remove('ld-on');
  lenis?.start();
  await sleep(750);
  ld.remove();
}
