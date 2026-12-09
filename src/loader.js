/* ============================================================================
   Scene 1, the slate (markup and motion live inline in index.html so they
   paint first). The slate rises in front of the palms and the stick opens and
   holds; once the page is ready it claps shut, "Action", the slate is carried
   out of frame to the right, and the set it stood on is the film's first frame.
   ========================================================================== */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function finishLoader(ready) {
  const ld = document.getElementById('ld');
  const html = document.documentElement;
  if (!ld) return;
  if (html.classList.contains('no-ld')) { ld.remove(); return; }
  // wait for the clapper to finish opening (and the page to be ready)
  const open = document.getAnimations?.().find((a) => a.animationName === 'ld-open');
  // and hold it open a beat, so the clap reads as a clap
  // never hold a guest on a slow connection: after 3.5 s the slate claps whatever is still loading
  await Promise.all([Promise.race([ready, sleep(3500)]), (open ? Promise.race([open.finished.catch(() => {}), sleep(2600)]) : sleep(1700)).then(() => sleep(450))]);
  const lenis = window.REEL?.lenis;
  lenis?.stop();
  ld.classList.add('ld--clap');
  // the slate holds a moment after the clap, so it is seen, before the crew takes it away
  await sleep(1100);
  ld.classList.add('ld--go');
  await sleep(800);
  ld.classList.add('ld--out');
  html.classList.remove('ld-on');
  lenis?.start();
  await sleep(750);
  ld.remove();
}
