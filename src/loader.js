/* ============================================================================
   Scene 1, the slate (markup and motion live inline in index.html so they
   paint first). The slate rises in front of the palms and the stick opens and
   holds. Once the page is ready it waits for the guest: their first scroll
   claps it shut, "Action", the slate is carried out of frame to the right, and
   the set it stood on is the film's first frame. A guest who scrolls all the
   way back to the top finds the slate there again, open, ready for another take.
   ========================================================================== */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const frame = () => new Promise((r) => requestAnimationFrame(() => r()));

// the guest's scroll down (or a swipe up, a click, or the keys that scroll a page)
function scrollDown() {
  return new Promise((go) => {
    const KEYS = ['ArrowDown', 'PageDown', 'End', ' ', 'Spacebar', 'Enter'];
    const types = ['wheel', 'touchstart', 'touchmove', 'pointerdown', 'keydown'];
    let y0 = null;
    const fire = (e) => {
      if (e.type === 'keydown' && !KEYS.includes(e.key)) return;
      if (e.type === 'wheel' && e.deltaY <= 0) return;
      if (e.type === 'touchstart') { y0 = e.touches[0].clientY; return; }
      // a finger moving up the screen scrolls the page down; pulling down at the top does not count
      if (e.type === 'touchmove' && (y0 === null || y0 - e.touches[0].clientY < 8)) return;
      if (e.type === 'pointerdown' && e.pointerType === 'touch') return;
      types.forEach((ty) => removeEventListener(ty, fire, true));
      go();
    };
    types.forEach((ty) => addEventListener(ty, fire, { capture: true, passive: true }));
  });
}

// back at the top: only after the guest has really left it (more than half a screen down)
function backAtTop() {
  return new Promise((go) => {
    let away = scrollY > innerHeight * 0.5;
    const on = () => {
      if (scrollY > innerHeight * 0.5) away = true;
      else if (away && scrollY <= 2) { removeEventListener('scroll', on); go(); }
    };
    addEventListener('scroll', on, { passive: true });
  });
}

export async function finishLoader(ready) {
  const ld = document.getElementById('ld');
  const html = document.documentElement;
  if (!ld) return;
  if (html.classList.contains('no-ld')) { ld.remove(); return; }
  // listen from the start, so a guest who scrolls while it is still loading is not asked twice
  let scrolled = scrollDown();
  // wait for the clapper to finish opening (and the page to be ready)
  const open = document.getAnimations?.().find((a) => a.animationName === 'ld-open');
  // and hold it open a beat, so the clap reads as a clap
  // never hold a guest on a slow connection: after 3.5 s the slate is ready whatever is still loading
  // with the film's own slate there is no clapper to wait for: only the first frame
  const slate = ld.querySelector('.ld__slate');
  await Promise.all([Promise.race([ready, sleep(3500)]), slate ? (open ? Promise.race([open.finished.catch(() => {}), sleep(2600)]) : sleep(1700)).then(() => sleep(450)) : sleep(200)]);

  for (;;) {
    // the page stays still behind the slate (Lenis starts with the page, after this script)
    const lenis = window.REEL?.lenis;
    lenis?.stop();
    ld.classList.add('ld--ready');
    ld.setAttribute('aria-label', 'The slate. Scroll to begin');
    await scrolled;
    if (!slate) {
      // the film claps its own slate as the guest scrolls: the cover lifts straight away
      ld.classList.remove('ld--again');
      ld.classList.add('ld--out');
      html.classList.remove('ld-on');
      ld.setAttribute('aria-hidden', 'true');
      lenis?.start();
      await sleep(750);
      await backAtTop();
      window.REEL?.lenis?.stop();
      html.classList.add('ld-on');
      ld.removeAttribute('aria-hidden');
      ld.classList.remove('ld--ready');
      ld.classList.add('ld--again');
      await frame();
      ld.classList.remove('ld--out');
      scrolled = scrollDown();
      await sleep(300);
      continue;
    }
    ld.classList.add('ld--clap');
    // the clap, and a beat for it to land, before the crew takes the slate away
    await sleep(650);
    ld.classList.remove('ld--again');
    ld.classList.add('ld--go');
    await sleep(800);
    ld.classList.add('ld--out');
    html.classList.remove('ld-on');
    ld.setAttribute('aria-hidden', 'true');
    lenis?.start();
    await sleep(750);

    // another take: the guest scrolls back to the top and the slate is there again
    await backAtTop();
    window.REEL?.lenis?.stop();
    html.classList.add('ld-on');
    ld.removeAttribute('aria-hidden');
    ld.classList.remove('ld--ready', 'ld--clap', 'ld--go');
    ld.classList.add('ld--again');
    await frame();
    ld.classList.remove('ld--out');
    scrolled = scrollDown();
    // the slate rises and the stick opens, then it waits for the guest's next scroll
    await sleep(1150);
  }
}
