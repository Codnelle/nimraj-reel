/* ============================================================================
   Scene 1, the slate (markup and motion live inline in index.html so they
   paint first). The clapper opens once and holds; once the page is ready and
   it is fully open, it claps shut, "Action", cuts to black, and the black
   fades to the film.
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
  await Promise.all([Promise.race([ready, sleep(3500)]), (open ? open.finished.catch(() => {}) : sleep(1700)).then(() => sleep(450))]);
  const lenis = window.REEL?.lenis;
  lenis?.stop();
  ld.classList.add('ld--clap');
  await sleep(620);
  ld.classList.add('ld--cut'); // cut to black (ld-- prefix: the sea interlude owns .cut)
  await sleep(380);
  ld.classList.add('ld--out');
  html.classList.remove('ld-on');
  lenis?.start();
  try { sessionStorage.setItem('reel-ld', '1'); } catch { /* private mode */ }
  await sleep(850);
  ld.remove();
}
