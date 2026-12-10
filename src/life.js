// The things that keep the film alive between the big moments. All of it is in the
// brief's own vocabulary (Visual Direction v2, "The motion"): things drift, rise and
// settle; nothing slides in or bounces. Only loaded in motion mode.
import gsap from 'gsap';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- the hummingbird ------------------------------------------------
   "Guides guests down the page and lands by the RSVP." It waits at the edge of the
   frame once the opening has played, flies to each scene's flowers as they come
   up and drinks from them, then settles in its place beside the reply card. It is
   the RSVP's painted bird: the one in the page stays hidden and the guide lands
   exactly on top of it. */
const BIRD = { w: 840, h: 500, beak: { x: 0.935, y: 0.155 } };
// where on each painting the bird drinks (fractions of the painting's box)
// (a third value of -1: it hovers on the far side, facing back in. At the event paintings it
// waits in their blank top corner, facing the picture: over the painting it was camouflaged)
const PERCH = { lily: [0.3, 0.32], tulips: [0.34, 0.2], jasmine: [0.32, 0.36], art: [0.9, 0.06, -1] };

export function guide(src) {
  const home = $('.wc--hummingbird');
  const intro = $('.intro'), credits = $('.credits');
  if (!home || !intro) return;
  // the painted flowers, and each event's painting on the call sheets (it visits the top corner)
  const flowers = [
    ...$$('.wc--lily, .wc--tulips, .wc--jasmine').map((el) => ({ el, at: PERCH[el.className.match(/wc--(\w+)/)[1]] })),
    ...$$('.dsheet__art').map((el) => ({ el, at: PERCH.art })),
  ];

  const keepClear = $$('.dsheet__no, .call__no');
  const bird = document.createElement('img');
  Object.assign(bird, { src, alt: '', className: 'guide', decoding: 'async' });
  bird.setAttribute('aria-hidden', 'true');
  // if the picture cannot load, the RSVP's own painted bird stays in its place instead
  bird.onerror = () => { bird.remove(); document.documentElement.classList.remove('has-guide'); };
  document.body.append(bird);
  document.documentElement.classList.add('has-guide');
  // it flies for every guest (phones on battery saver or with Reduce Motion report "reduce",
  // and it was hidden from all of them); for those it glides without the hover's bob and tilt
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  let x = innerWidth + 40, y = innerHeight * 0.3, w = 0, face = 1, alpha = 0, vx = 0, vy = 0, last = performance.now();
  // big enough to be noticed on a phone (it was a fingertip), and still small beside the flowers
  const small = () => (innerWidth < 700 ? 108 : 128);
  w = small();

  gsap.ticker.add(() => {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = now / 1000, W = innerWidth, H = innerHeight;
    // on screen from the invitation card, once the film has handed over, to the last of the credits
    const on = intro.getBoundingClientRect().bottom < H * 0.8 && (!credits || credits.getBoundingClientRect().bottom > H * 1.15);

    // while it is out of the film it does nothing at all
    if (!on && alpha < 0.01) { bird.style.opacity = '0'; return; }
    const hr = home.getBoundingClientRect();
    const landing = hr.top < H * 0.8 && hr.bottom > H * 0.05;
    let tx, ty, tw, rest = 1;
    if (landing) {
      tx = hr.left; ty = hr.top; tw = hr.width;
    } else {
      tw = small();
      // the flowers on screen; the bird goes to the one nearest the middle of the frame
      let best = null, bd = Infinity;
      for (const f of flowers) {
        const r = f.el.getBoundingClientRect();
        if (r.bottom < H * 0.1 || r.top > H * 0.82) continue;
        const d = Math.abs(r.top + r.height / 2 - H * 0.42);
        if (d < bd) { bd = d; best = { r, at: f.at }; }
      }
      if (best) {
        const px = best.r.left + best.r.width * best.at[0], py = best.r.top + best.r.height * best.at[1];
        ty = py - BIRD.beak.y * tw * (BIRD.h / BIRD.w);
        // facing left it is mirrored, and the beak is at the image's left
        const right = () => { rest = 1; tx = px - BIRD.beak.x * tw; };
        const left = () => { rest = -1; tx = px - (1 - BIRD.beak.x) * tw; };
        if (best.at[2] === -1) { left(); if (tx + tw > W - 6) right(); }
        // a flower at the left edge of a phone: it would hover off the screen, so it comes
        // round to the flower's other side
        else { right(); if (tx < 8) left(); }
      } else {
        // no flowers in this frame: on a desktop it waits in the corner under the bar,
        // well clear of the reading; on a phone it hovers small by the bottom corner,
        // keeping the guest company down the page
        if (W < 900) { tw = 96; tx = W - tw - 10; ty = H - tw * (BIRD.h / BIRD.w) - 96; }
        else { tx = W - tw - 28; ty = 82; }
      }
      // never off the screen, and never under the bar at the top
      tx = clamp(tx, 6, W - tw - 6);
      ty = clamp(ty, 70, H - tw * (BIRD.h / BIRD.w) - 12);
      // and never over a note the guest must read (no navy): it waits just above it, or below
      const bh = tw * (BIRD.h / BIRD.w);
      for (const el of keepClear) {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > H || tx > r.right || tx + tw < r.left || ty > r.bottom || ty + bh < r.top) continue;
        ty = r.top - bh - 6 >= 70 ? r.top - bh - 6 : r.bottom + 6;
      }
    }
    // it flies in a gentle arc: higher while it still has ground to cover
    const far = Math.hypot(tx - x, ty - y);
    ty -= Math.min(90, Math.abs(tx - x) * 0.2);
    const glued = landing && far < 30;
    const k = 1 - Math.pow(glued ? 0.0005 : 0.055, dt);
    const nx = lerp(x, tx, k), ny = lerp(y, ty, k);
    vx = lerp(vx, (nx - x) / Math.max(dt, 1e-3), 0.2); vy = lerp(vy, (ny - y) / Math.max(dt, 1e-3), 0.2);
    x = nx; y = ny; w = lerp(w, tw, 1 - Math.pow(0.04, dt));
    if (!landing && Math.abs(vx) > 60) face = vx < 0 ? -1 : 1;
    else if (landing || far < 20) face = landing ? 1 : rest;
    alpha = lerp(alpha, on ? 1 : 0, 1 - Math.pow(0.02, dt));
    if (!on && alpha < 0.01) { x = tx; y = ty; } // it re-enters from where it is wanted

    // hovering: a small bob and a tilt into the direction of flight; still once landed
    const hover = glued || calm.matches ? 0 : 1;
    const bob = Math.sin(t * 4.6) * 4 * hover, tilt = clamp(vy * 0.02, -14, 14) * hover + Math.sin(t * 2.3) * 2 * hover;
    bird.style.opacity = alpha.toFixed(3);
    bird.style.width = `${w.toFixed(1)}px`;
    bird.style.transform = `translate3d(${x.toFixed(1)}px, ${(y + bob).toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg) scaleX(${face})`;
  });
}

function words(el) {
  const walk = (n) => {
    for (const ch of [...n.childNodes]) {
      if (ch.nodeType === 3) {
        const frag = document.createDocumentFragment();
        ch.textContent.split(/(\s+)/).forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.append(p); return; }
          const s = document.createElement('span'); s.className = 'w'; s.textContent = p; frag.append(s);
        });
        ch.replaceWith(frag);
      } else if (ch.nodeType === 1) walk(ch);
    }
  };
  walk(el);
  return $$('.w', el);
}

/* ---------- headings rise word by word ------------------------------------- */
export function headings(ease) {
  $$('.scn .sh__t, .credits .cr__star').forEach((h) => {
    const ws = words(h);
    gsap.from(ws, {
      opacity: 0, yPercent: 60, filter: 'blur(8px)', duration: 1.3, ease, stagger: 0.09, clearProps: 'filter',
      scrollTrigger: { trigger: h, start: 'top 88%' },
    });
  });
}
