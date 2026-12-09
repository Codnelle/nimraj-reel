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
const PERCH = { lily: [0.3, 0.32], tulips: [0.34, 0.2], jasmine: [0.32, 0.36], art: [0.86, 0.12] };

export function guide(src) {
  const home = $('.wc--hummingbird');
  const intro = $('.intro'), credits = $('.credits');
  if (!home || !intro) return;
  // the painted flowers, and each event's painting on the call sheets (it visits the top corner)
  const flowers = [
    ...$$('.wc--lily, .wc--tulips, .wc--jasmine').map((el) => ({ el, at: PERCH[el.className.match(/wc--(\w+)/)[1]] })),
    ...$$('.dsheet__art').map((el) => ({ el, at: PERCH.art })),
  ];

  const bird = document.createElement('img');
  Object.assign(bird, { src, alt: '', className: 'guide', decoding: 'async' });
  bird.setAttribute('aria-hidden', 'true');
  document.body.append(bird);
  document.documentElement.classList.add('has-guide');

  let x = innerWidth + 40, y = innerHeight * 0.3, w = 0, face = 1, alpha = 0, vx = 0, vy = 0, last = performance.now();
  const small = () => (innerWidth < 700 ? 64 : 112);
  w = small();

  gsap.ticker.add(() => {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = now / 1000, W = innerWidth, H = innerHeight;
    // on screen only between the opening and the credits
    const on = intro.getBoundingClientRect().bottom < H * 0.45 && (!credits || credits.getBoundingClientRect().top > H * 0.55);

    // while it is out of the film it does nothing at all
    if (!on && alpha < 0.01) { bird.style.opacity = '0'; return; }
    const hr = home.getBoundingClientRect();
    const landing = hr.top < H * 0.8 && hr.bottom > H * 0.05;
    let tx, ty, tw;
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
        tx = px - BIRD.beak.x * tw; ty = py - BIRD.beak.y * tw * (BIRD.h / BIRD.w);
      } else {
        // no flowers in this frame: on a desktop it waits in the corner under the bar,
        // well clear of the reading; on a phone it hovers small by the bottom corner,
        // keeping the guest company down the page
        if (W < 900) { tw = 46; tx = W - tw - 10; ty = H - tw * (BIRD.h / BIRD.w) - 96; }
        else { tx = W - tw - 28; ty = 82; }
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
    else if (landing || far < 20) face = 1;
    alpha = lerp(alpha, on ? 1 : 0, 1 - Math.pow(0.02, dt));
    if (!on && alpha < 0.01) { x = tx; y = ty; } // it re-enters from where it is wanted

    // hovering: a small bob and a tilt into the direction of flight; still once landed
    const hover = glued ? 0 : 1;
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
