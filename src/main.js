/* ============================================================================
   Rajat & Nimisha · Take One
   The site plays like a short film shot in Goa (Sosh Media, Visual Direction
   Draft 2). A slate claps (the loader, in index.html). Scrolling walks the
   camera down to the beach, where the invitation is waiting in the sand; it
   comes out of its envelope and becomes the page. Then the film, scene by
   scene: the invitation (04), the cast (05), the call sheets (06), Goa (07),
   the FAQ, the RSVP (08) and the end credits (09).
   Three ingredients only: golden light, cotton paper, the film set. Seven
   colours, three typefaces, no gold and nothing glossy.
   ?still or reduced motion = the first frame, then everything laid out flat.
   ========================================================================== */
import '@fontsource-variable/bodoni-moda/opsz.css';
import '@fontsource-variable/bodoni-moda/opsz-italic.css';
import '@fontsource-variable/newsreader/opsz.css';
import '@fontsource-variable/newsreader/opsz-italic.css';
import '@fontsource/courier-prime/400.css';
import '@fontsource/courier-prime/700.css';
import './styles/site.css';

import W from './content.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CustomEase } from 'gsap/CustomEase';
import Lenis from 'lenis';
import { cover } from './film.js';
import { initRsvp } from './rsvp.js';
import { finishLoader } from './loader.js';
import { guide, grain, headings, tags, reel, sheets } from './life.js';
// where the site lives (/ in dev, /nimraj/ on GitHub Pages); public files are under it
const BASE = import.meta.env.BASE_URL;

gsap.registerPlugin(ScrollTrigger, CustomEase);
// the one easing curve in the brief: slow in, slower out, no bounce
const REEL = CustomEase.create('reel', '0.22,1,0.36,1');

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// *word* in the copy = the italic half of a heading
const em = (s) => esc(s).replace(/\*(.+?)\*/g, '<em>$1</em>');
const STILL = new URLSearchParams(location.search).has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const two = (n) => String(n).padStart(2, '0');

/* ---------- small pieces -------------------------------------------------- */
// the RN monogram, painted: sea-glass letters, a hummingbird and lilies (Sosh Media's watercolour)
const monogram = (id, cls = '') => `<img class="mono ${cls}" src="${BASE}img/take/mono.webp" width="400" height="280" alt="" aria-hidden="true" decoding="async">`;
// a hairline either side of a small blush heart
const heart = (cls = '') => `<div class="hr ${cls}" aria-hidden="true"><i></i><svg viewBox="-7 -7 14 14"><path d="M0 4.2C-7.2-1-4.6-6.8 0-3.1 4.6-6.8 7.2-1 0 4.2Z"/></svg><i></i></div>`;
// the boxed scene tag: SC. 04 | THE INVITATION | TAKE 1
const tag = (no, name, take = true) => `<p class="tag"><b>${no}</b><span>${esc(name)}</span>${take ? '<span>Take 1</span>' : ''}</p>`;

// breathing shadows: the painted palm frond, cast as a soft shadow that drifts over the paper
const shade = (side = 'r') => `<img class="palmshade palmshade--${side}" src="${BASE}img/take/frond.webp" alt="" aria-hidden="true" loading="lazy" decoding="async">`;

/* ---------- the top bar ---------------------------------------------------- */
const NAV = [['cast', 'The Cast'], ['callsheets', 'Call Sheets'], ['goa', 'Goa'], ['faq', 'FAQ']];
function bar() {
  return `<a class="bar__mark" href="#top" aria-label="Back to the start">R <i>&amp;</i> N</a>
    <nav class="bar__nav" aria-label="Scenes">${NAV.map(([id, l]) => `<a href="#${id}">${l}</a>`).join('')}</nav>
    <span class="bar__tc" aria-hidden="true"><i></i><span data-tc>00:00:00</span></span>
    <a class="bar__rsvp" href="#rsvp">RSVP</a>`;
}

/* ---------- scenes 01–03: the walk to the beach ---------------------------- */
// The client's storyboard (Visual Direction, page 5), in three frames: behind the
// palms (0%), out onto the beach where the card lies in the sand (50%), the card
// lifted up to the camera (100%). One camera move the guest drives by scrolling;
// once the card is up, its paper becomes the page.
function intro() {
  const src = (n) => `<source media="(max-aspect-ratio: 1/1) and (max-width: 1023px)" srcset="${BASE}img/open/${n}-m.webp"><img src="${BASE}img/open/${n}-d.webp"`;
  return `<section class="intro" id="top" aria-label="The opening">
    <div class="intro__stage">
      <div class="op" aria-hidden="true">
        <i class="op__sky"></i>
        <picture class="op__l op__beach">${src('beach')} alt="" decoding="async"></picture>
        <picture class="op__l op__palms">${src('palms')} alt="" fetchpriority="high" decoding="async"></picture>
        <picture class="op__l op__hands">${src('hands')} alt="" decoding="async"></picture>
        <i class="op__shade"></i>
        <i class="op__paper"></i>
      </div>
      <p class="vh">A path between the palms opens onto a beach in Goa; an invitation lies on the sand, and two hands lift it up to the camera.</p>
      <div class="film__title">
        <p class="label film__date">26 &amp; 27 February 2027 · Goa</p>
        <h1 class="film__names">${esc(W.couple.a)} <em>&amp;</em> ${esc(W.couple.b)}</h1>
        ${heart('hr--film')}
      </div>
      <p class="label film__cue">Scroll<i></i></p>
      <div class="title">
        ${monogram('mw-title', 'mono--title')}
        <p class="title__inv"><span>You are</span> Invited</p>
        ${heart('hr--title')}
        <p class="title__req">The ${esc(W.families.a)} &amp; ${esc(W.families.b)} families request the pleasure of your company at the wedding of</p>
        <p class="title__names">${esc(W.couple.a)} <em>&amp;</em> ${esc(W.couple.b)}</p>
        <p class="label title__when">Friday 26 &amp; Saturday 27 February 2027 · Goa</p>
      </div>
    </div>
  </section>`;
}

/* ---------- pictures and paint --------------------------------------------- */
// The photographs and watercolours come from Sosh Media's direction (Draft 2): one roll
// of film, one painter. Photos have a small and a large cut; widths for srcset.
const PH = { golden: 1344, table: 1800, sea: 1800, tuberose: 1440, palmlight: 1440, paper: 1440, palms: 1195, verandah: 1800, villa: 1800, mandap: 1800, wcbeach: 1440 };
const pic = (n, alt, sizes = '100vw') => `<img src="${BASE}img/take/${n}-sm.webp" srcset="${BASE}img/take/${n}-sm.webp 800w, ${BASE}img/take/${n}-lg.webp ${PH[n]}w" sizes="${sizes}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
// a watercolour, painted straight onto the paper (no box): one per screen
const paint = (n, cls = '') => `<img class="wc wc--${n} ${cls}" src="${BASE}img/take/${n}.webp" alt="" aria-hidden="true" loading="lazy" decoding="async" data-wc>`;

/* ---------- scene 04: the invitation, with a countdown to Take 1 ----------- */
function invitation() {
  const I = W.invitation;
  return `<section class="scn scn--invite" id="invite" aria-labelledby="invite-t">
    ${shade('r')}
    <div class="inv wrap">
      <figure class="inv__ph ph" data-ph>
        ${pic('paper', 'The invitation on cotton paper, painted with a hummingbird and tulips, beside jasmine, a ribbon and an old key, in the late sun', '(min-width: 900px) 42vw, 100vw')}
      </figure>
      <div class="inv__txt">
        ${paint('lily')}
        <div data-up>
          ${tag('SC. 04', 'The Invitation')}
          <p class="caps inv__eye">${esc(I.eyebrow)}</p>
          <h2 class="h1 h1--xl" id="invite-t">${em(I.title)}</h2>
          ${I.note.map((p) => `<p class="body inv__note">${esc(p)}</p>`).join('')}
          <p class="inv__sig">${esc(W.couple.a)} <i>&amp;</i> ${esc(W.couple.b)}</p>
          <div class="cd" role="timer" aria-label="Time until the first event">
            ${[['d', 'Days'], ['h', 'Hours'], ['m', 'Minutes'], ['s', 'Seconds']].map(([k, l]) => `<p class="cd__u"><b data-cd="${k}">00</b><span>${l}</span></p>`).join('')}
            <p class="cd__l">${esc(I.countdownLabel)}</p>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

/* ---------- a cut: the sea, letterboxed, with a subtitle -------------------- */
function interlude() {
  return `<section class="cut" aria-label="An interlude: the sea">
    <figure class="cut__ph" data-pan>${pic('sea', 'Sea-glass water running up over warm sand')}</figure>
    <p class="cut__burn" aria-hidden="true"><span>SC. 04A</span><span>EXT. THE SEA · LATE SUN</span></p>
    <p class="cut__sub" data-up="self">Two slow days by the sea, with the people who made us who we are.</p>
  </section>`;
}

/* ---------- scene 05: the cast -------------------------------------------- */
// until the couple send their own photos, the strip holds stills from the direction
const STAND = [['tuberose', 'Hands holding a stem of tuberose'], ['palmlight', 'Palm light on a warm wall'], ['table', 'A long table laid on the sand']];
function cast() {
  const S = W.story;
  const frames = S.frames.map((fr, i) => ({ ...fr, n: fr.img || STAND[i][0], alt: fr.caption || STAND[i][1] }));
  return `<section class="scn scn--sand" id="cast" aria-labelledby="cast-t">
    <div class="cast wrap">
      <div class="cast__txt">
        <header class="cast__head" data-up>
          ${tag('SC. 05', 'The Cast')}
          <h2 class="h1 h1--xl" id="cast-t">${em(S.title)}</h2>
          <p class="body cast__lede">${esc(S.intro)}</p>
        </header>
        ${paint('tulips')}
        <div class="reel" data-up="self">
          <p class="reel__edge" aria-hidden="true"><span>R&amp;N 400</span><span>▸ 01</span><span>▸ 02</span><span>▸ 03</span></p>
          <ol class="reel__frames">${frames.map((fr) => `<li class="reel__f">${fr.img ? `<img src="${BASE}img/story/${fr.img}.webp" alt="${esc(fr.alt)}" loading="lazy">` : pic(fr.n, fr.alt, '(min-width: 900px) 14vw, 30vw')}</li>`).join('')}</ol>
        </div>
        <ol class="reel__caps" aria-hidden="true">${frames.map((fr, i) => `<li class="label">Frame ${two(i + 1)}${fr.year ? ` · ${esc(fr.year)}` : ''}</li>`).join('')}</ol>
      </div>
      <figure class="cast__ph ph" data-ph>
        ${pic('golden', 'Two people walking hand in hand along the water’s edge at sunset, palms behind them', '(min-width: 900px) 40vw, 100vw')}
        <figcaption class="label">Fig. 01 · Golden hour</figcaption>
      </figure>
    </div>
  </section>`;
}

/* ---------- scene 06: each day as a call sheet ----------------------------- */
const EV = Object.fromEntries(W.events.map((e) => [e.id, e]));
const sheetDate = (d) => { const [w, n, m] = d.date.split(' '); return `${w.slice(0, 3)} ${n} ${m.slice(0, 3)}<span class="sheet__yr"> 2027</span>`; };
const span = (it) => (it.time ? `${it.time}${it.until ? ` – ${it.until}` : ''}` : 'To be confirmed');

function call(it) {
  const e = EV[it.event], w = e.wardrobe;
  const row = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
  // costume department swatches: little squares of cloth, named
  const sw = w ? `<ul class="sw" aria-label="Colours to wear">${w.chips.map((c) => `<li><i style="--c:${c.hex}"></i>${esc(c.name)}</li>`).join('')}</ul>` : '';
  const forbid = w && w.forbid ? `<p class="call__no"><i style="--c:${w.forbid.hex}"></i><span><b>No ${esc(w.forbid.name.toLowerCase())}, please.</b> ${esc(w.forbid.reason)}</span></p>` : '';
  return `<section class="call" id="${e.id}" data-t="${it.time || ''}">
      <h3 class="h2 call__name">${esc(e.name)}</h3>
      <p class="call__kick">${esc(e.kicker)}${e.alias ? ` · <span>${esc(e.alias)}</span>` : ''}</p>
      <dl class="rows">
        ${row('Call time', `${esc(span(it))}<span class="now" hidden> · Rolling now</span>`)}
        ${row('Location', e.venue ? `${esc(e.venue)}, ${esc(W.venue.name)}` : 'To be confirmed')}
        ${row('Wardrobe', w ? esc(w.line) : 'To follow')}
      </dl>
      ${w ? `${sw}${forbid}<details class="call__more"><summary>Wardrobe notes</summary><p>${esc(w.detail)}</p></details>` : ''}
    </section>`;
}

function sheet(d, i) {
  const wrapDay = !d.items.some((it) => it.event);
  let html = '', run = [];
  const flush = () => {
    if (run.length) html += `<ul class="also">${run.map((it) => `<li data-t="${it.time || ''}"><time>${esc(it.time || 'TBC')}</time><span>${esc(it.name)}${it.note ? ` · ${esc(it.note)}` : ''}<span class="now" hidden> · Rolling now</span></span></li>`).join('')}</ul>`;
    run = [];
  };
  d.items.forEach((it) => { if (it.event) { flush(); html += call(it); } else run.push(it); });
  flush();
  return `<article class="sheet${wrapDay ? ' sheet--wrap' : ''}" id="day-${d.iso}" data-iso="${d.iso}" data-up="self">
      <header class="sheet__bar"><b>${wrapDay ? 'Wrap' : 'Call sheet'}</b><span>Day ${two(i + 1)}</span><time datetime="${d.iso}">${sheetDate(d)}</time></header>
      <div class="sheet__body">${html}
        ${wrapDay ? '' : `<a class="link" href="${W.venue.mapsUrl}" target="_blank" rel="noopener">Directions <span aria-hidden="true">→</span></a>`}
      </div>
    </article>`;
}

function callSheets() {
  return `<section class="scn" id="callsheets" aria-labelledby="cs-t">
    ${shade('l')}
    <div class="wrap">
      <header class="shead" data-up>
        ${tag('SC. 06', 'Call Sheets')}
        <h2 class="h1 h1--xl" id="cs-t">Two days <em>in Goa</em></h2>
      </header>
      ${paint('jasmine')}
      <figure class="pano" data-pano>
        <div class="pano__ph">${pic('table', 'A long table laid on the sand at dusk: tuberose, candles and cane chairs, the sea behind', '(min-width: 1240px) 1180px, 100vw')}</div>
        <figcaption class="pano__burn"><span>EXT. BEACH LAWN · DUSK</span><span>DAY 02</span></figcaption>
      </figure>
      <div class="sheets">${W.days.map(sheet).join('')}</div>
    </div>
  </section>`;
}

/* ---------- scene 07: location -------------------------------------------- */
function goa() {
  const v = W.venue;
  const row = (k, val) => `<div><dt>${k}</dt><dd>${val}</dd></div>`;
  const air = W.airports.map((a) => `<span class="air"><b>${esc(a.name)} (${a.code})</b> ${a.km} km, ${esc(a.time)} by car <a href="${a.directions}" target="_blank" rel="noopener">Directions&nbsp;→</a></span>`).join('');
  return `<section class="scn scn--goa" id="goa" aria-labelledby="goa-t">
    <div class="loc">
      <figure class="loc__ph" data-ph>
        ${pic('palms', 'Two palms leaning over a quiet beach in the late sun', '(min-width: 900px) 50vw, 100vw')}
        <figcaption class="label">${esc(v.area)}</figcaption>
      </figure>
      <div class="loc__txt">
        ${paint('frond')}
        <div data-up>
          ${tag('SC. 07', 'Location', false)}
          <h2 class="h1 h1--xl" id="goa-t">${esc(v.name)}, <em>Goa</em></h2>
          <p class="body loc__line">${esc(v.line)}.</p>
          <dl class="rows">
            ${row('Address', esc(v.area))}
            ${row('From airport', air)}
            ${row('Stay', v.stay ? esc(v.stay) : 'Details to follow')}
            ${row('Pack', 'A light layer for the evening breeze, and sunscreen')}
          </dl>
          <a class="btn btn--line" href="${v.mapsUrl}" target="_blank" rel="noopener"><span>Open in maps</span></a>
        </div>
      </div>
    </div>
  </section>`;
}

/* ---------- FAQ ------------------------------------------------------------ */
function faq() {
  return `<section class="scn" id="faq" aria-labelledby="faq-t">
    ${shade('r')}
    <div class="wrap faq">
      <header class="faq__head" data-up>
        <p class="tag"><b>FAQ</b><span>Notes for the cast</span></p>
        <h2 class="h1 h1--xl" id="faq-t">Good to <em>know</em></h2>
        <p class="body faq__lede">Anything else, ask us. We’d rather you asked twice than missed your call.</p>
      </header>
      <div class="faq__list" data-up>
        ${W.faq.map((q, i) => `<details class="qa"><summary><b class="qa__n">${two(i + 1)}</b><span>${esc(q.q)}</span><i aria-hidden="true"></i></summary><p class="body">${esc(q.a)}</p></details>`).join('')}
      </div>
    </div>
  </section>`;
}

/* ---------- scene 08: confirm your call time -------------------------------- */
function rsvp() {
  const R = W.rsvp;
  return `<section class="scn scn--dune" id="rsvp" aria-labelledby="rsvp-t">
    <div class="wrap rs">
      <header class="rs__head" data-up>
        ${tag('SC. 08', 'RSVP')}
        <h2 class="h1 h1--xl" id="rsvp-t">${em(R.title)}</h2>
        <p class="body rs__by">Kindly reply by <b>${esc(R.deadline)}</b>. It takes a minute, and it helps us set the right number of chairs on the sand.</p>
      </header>
      ${paint('hummingbird')}
      <form class="slip" id="rsvp-form" novalidate data-up="self">
        <header class="slip__bar"><b>Call time</b><span>Confirmation</span><span class="slip__sc">SC. 08</span></header>
        <div class="slip__in">
          <div class="reply__body">
            <label class="ln"><span class="ln__k">Your name</span><input name="name" autocomplete="name" maxlength="120" placeholder="Your full name"></label>
            <label class="ln"><span class="ln__k">How many of you</span><input name="guests" inputmode="numeric" pattern="[0-9]*" value="1" maxlength="2"></label>
            <fieldset class="ln ln--set"><legend class="ln__k">Which days</legend>
              <div class="ticks">${R.days.map((d) => `<label class="tick"><input type="checkbox" name="${d.key}"><span><i></i><b>${esc(d.label)}</b> ${esc(d.date)}<em>${esc(d.what)}</em></span></label>`).join('')}</div>
            </fieldset>
            <fieldset class="ln ln--set"><legend class="ln__k">Food</legend>
              <div class="ticks ticks--row">${R.food.map((o) => `<label class="tick tick--round"><input type="radio" name="food" value="${esc(o.value)}"><span><i></i>${esc(o.label)}</span></label>`).join('')}</div>
            </fieldset>
            <label class="ln"><span class="ln__k">A note <em>(optional)</em></span><input name="note" maxlength="1000" placeholder="A line for the couple, if you like"></label>
          </div>
          <div class="reply__done" hidden tabindex="-1">
            ${paint('lily', 'wc--done')}
            <p class="label">Call time confirmed</p>
            <p class="h2 reply__thanks">${esc(R.wrap)} Thank you, <span class="reply__name"></span>.</p>
            <p class="body">${esc(R.wrapSub)}</p>
          </div>
          <p class="reply__err" role="alert" aria-live="assertive"></p>
          <button class="btn" type="submit"><span>${esc(R.submit)}</span></button>
          <p class="small reply__preview" hidden>Preview: replies are not saved yet.</p>
        </div>
      </form>
    </div>
  </section>`;
}

/* ---------- scene 09: end credits ------------------------------------------ */
// set like a film's crawl: the role on the left of a centre line, the name on the right
const CREDITS = () => [
  ['Produced by', 'The Dhiris &amp; Jadhav families'],
  ['On location', `${esc(W.venue.name)}<br>${esc(W.venue.area)}`],
  ['Principal photography', '26 &amp; 27 February 2027'],
  ['Wardrobe', 'Yours. See the call sheets'],
  ['Weather', 'Goa, in February'],
];
function credits() {
  return `<footer class="credits" id="credits" aria-label="End credits">
    <div class="credits__view">
      <div class="credits__roll">
        <p class="cr__over">${esc(W.couple.a)} &amp; ${esc(W.couple.b)} · Take One</p>
        <div class="cr__lead"><p class="cr__role">Starring</p><p class="cr__star">${esc(W.couple.a)} <i>&amp;</i> ${esc(W.couple.b)}</p></div>
        <dl class="cr__list">${CREDITS().map(([r, n]) => `<div><dt>${r}</dt><dd>${n}</dd></div>`).join('')}</dl>
        <div class="cr__and"><p class="cr__role">And</p><p class="cr__you">You, for being in it</p></div>
        <p class="cr__fade">Fade out.</p>
      </div>
    </div>
  </footer>`;
}

$('#bar').innerHTML = bar();
$('#p').innerHTML = intro() + invitation() + interlude() + cast() + callSheets() + goa() + faq() + rsvp() + credits();

// the countdown to Take 1 (Goa time is in the date itself)
(function countdown() {
  const end = new Date(W.take1).getTime(), cells = {};
  $$('[data-cd]').forEach((b) => { cells[b.dataset.cd] = b; });
  const tick = () => {
    const left = Math.max(0, end - Date.now());
    const sec = Math.floor(left / 1000), m = Math.floor(sec / 60);
    cells.d.textContent = two(Math.floor(m / 1440));
    cells.h.textContent = two(Math.floor(m / 60) % 24);
    cells.m.textContent = two(m % 60);
    cells.s.textContent = two(sec % 60);
    if (!left) { $('.cd__l').textContent = 'Rolling'; return; }
    setTimeout(tick, 1000 - (Date.now() % 1000));
  };
  tick();
})();
// the timecode in the bar: how long the guest has been on set
(function timecode() {
  const el = $('[data-tc]'), t0 = Date.now();
  const tick = () => {
    const s = Math.floor((Date.now() - t0) / 1000);
    el.textContent = `${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
    setTimeout(tick, 1000 - ((Date.now() - t0) % 1000));
  };
  tick();
})();
document.documentElement.classList.add(STILL ? 'still' : 'm');
$('#bar').classList.add('bar--film'); // the page opens on the film

/* ---------- motion -------------------------------------------------------- */
// Where things are in each frame, as fractions of the frame (measured on the frames
// in public/img/open). gap: the opening at the end of the palm path, and the
// horizon seen through it. horizon / card: on the beach. held: the card in the hands.
const OPEN = {
  d: { w: 1344, h: 752, gap: { x: 0.4855, y: 0.462 }, horizon: 0.278, card: { x: 0.499, y: 0.789, w: 0.079 }, held: { x0: 0.316, y0: 0.112, x1: 0.676, y1: 0.888 } },
  m: { w: 752, h: 1344, gap: { x: 0.4916, y: 0.498 }, horizon: 0.379, card: { x: 0.4985, y: 0.6645, w: 0.141 }, held: { x0: 0.242, y0: 0.309, x1: 0.744, y1: 0.657 } },
};
const pickOpen = () => (matchMedia('(max-aspect-ratio: 1/1)').matches && innerWidth < 1024 ? 'm' : 'd');
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (t) => Math.min(1, Math.max(0, t));

function opening(scrub = true) {
  const stage = $('.intro__stage');
  const beach = $('.op__beach'), palms = $('.op__palms'), hands = $('.op__hands');
  const key = pickOpen(), F = OPEN[key];
  // how far away the beach is when first seen through the palms
  const FAR = key === 'd' ? 0.42 : 0.4;
  const st = { walk: 0, push: 0, lift: 0, close: 0 };
  let G = {};

  const measure = () => {
    const W = stage.clientWidth, H = stage.clientHeight;
    const c = cover(F.w, F.h, W, H);
    const at = (x, y) => ({ x: c.dx + x * c.dw, y: c.dy + y * c.dh });
    for (const el of [beach, palms, hands]) Object.assign(el.style, { width: `${c.dw}px`, height: `${c.dh}px`, left: `${c.dx}px`, top: `${c.dy}px` });
    const gap = at(F.gap.x, F.gap.y);
    const sea = at(F.card.x, F.horizon); // the horizon above the card, on the beach
    const card = at(F.card.x, F.card.y);
    const held = { a: at(F.held.x0, F.held.y0), b: at(F.held.x1, F.held.y1) };
    const hw = held.b.x - held.a.x, hh = held.b.y - held.a.y;
    G = {
      W, H, c, gap, sea, card,
      held: { x: (held.a.x + held.b.x) / 2, y: (held.a.y + held.b.y) / 2, w: hw, h: hh },
      // close in on the card in the sand, but only so far: the frame stays sharp
      zCard: Math.min(2.3, Math.max(1, (hw * 1.02) / (F.card.w * c.dw))),
      // push into the held card until its paper covers the screen
      zHeld: Math.max(W / hw, H / hh) * 1.12,
    };
    // the card in the sand, as wide as it is once the camera has closed in, against the one in the hands
    G.r0 = Math.min(1, (F.card.w * c.dw * G.zCard) / hw);
    palms.style.transformOrigin = `${gap.x - c.dx}px ${gap.y - c.dy}px`;
    render();
  };

  function render() {
    const { gap, sea, card, held, c } = G;
    if (!c) return;
    // 1. the walk: the palms pass either side of the camera; the beach comes up to meet it
    const w = st.walk, we = w * w * (3 - 2 * w);
    const k = 1 + Math.pow(w, 2.2) * 5.2;
    palms.style.transform = `scale(${k})`;
    palms.style.opacity = 1 - clamp01((w - 0.6) / 0.34);
    palms.style.filter = w > 0.25 ? `blur(${(clamp01((w - 0.25) / 0.55) * 9).toFixed(2)}px)` : 'none';
    // the beach: its horizon starts in the gap, small and far, and arrives full frame
    // it fills the frame a little before the palms have gone, so no edge of it ever shows
    const wb = clamp01(w / 0.82), wbe = wb * wb * (3 - 2 * wb);
    const s = lerp(FAR, 1, wbe);
    const ax = lerp(gap.x, sea.x, wbe), ay = lerp(gap.y, sea.y, wbe);
    // 2. out onto the beach and in towards the card
    const p = st.push, pe = p * p * (3 - 2 * p);
    const z = lerp(1, G.zCard, Math.pow(pe, 1.4));
    // compose: place the horizon point at (ax, ay) at scale s, then close in on the card
    const hx = sea.x - c.dx, hy = sea.y - c.dy;
    const cx = card.x, cy = card.y;
    // where the card would be after the walk transform, then zoom about it towards the centre
    const tx = ax - hx * s - c.dx, ty = ay - hy * s - c.dy;
    const kx = c.dx + tx + (cx - c.dx) * s, ky = c.dy + ty + (cy - c.dy) * s; // card on screen after the walk
    const gx = lerp(kx, held.x, pe), gy = lerp(ky, held.y, pe);
    const S = s * z;
    let bx = gx - (cx - c.dx) * S, by = gy - (cy - c.dy) * S; // the frame's top-left on screen
    if (S >= 1) { // once it is full frame, keep it covering the screen
      bx = Math.min(0, Math.max(G.W - c.dw * S, bx));
      by = Math.min(0, Math.max(G.H - c.dh * S, by));
    }
    beach.style.transform = `translate(${bx - c.dx}px, ${by - c.dy}px) scale(${S})`;
    // 3. two hands lift the card: it comes up out of the sand, exactly where it lay, towards the camera
    const l = st.lift, le = l * l * (3 - 2 * l);
    hands.style.opacity = clamp01(l * 2.2);
    // 4. the camera pushes into the card; its paper becomes the page
    const q = st.close, qe = q * q;
    const Z = lerp(1, G.zHeld, qe) * lerp(1.1, 1, le); // never below cover size, so its edges never show
    // the held card's centre: drawn to the middle of the screen as we close in
    const lx = held.x - c.dx, ly = held.y - c.dy;
    const ox = lerp(held.x, G.W / 2, qe), oy = lerp(held.y, G.H / 2, qe);
    hands.style.transform = `translate(${ox - c.dx - lx * Z}px, ${oy - c.dy - ly * Z}px) scale(${Z})`;
    // while it rises, only the card and the hands round it show, opening out to the whole frame
    if (le < 0.999) {
      const R = lerp(held.w * G.r0 * 0.75, Math.hypot(G.W, G.H), le) / Z;
      hands.style.maskImage = hands.style.webkitMaskImage = `radial-gradient(circle at ${lx}px ${ly}px, #000 ${R.toFixed(1)}px, transparent ${(R * 1.7).toFixed(1)}px)`;
    } else hands.style.maskImage = hands.style.webkitMaskImage = 'none';
    // close enough to the paper, the lens loses focus on it
    hands.style.filter = q > 0.5 ? `blur(${(clamp01((q - 0.5) / 0.5) * 6).toFixed(2)}px)` : 'none';
  }

  measure();
  if (!scrub) return { measure };
  ScrollTrigger.addEventListener('refreshInit', measure);

  const bar = $('#bar');
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    onUpdate: render,
    scrollTrigger: {
      trigger: '.intro', start: 'top top', end: 'bottom bottom', scrub: 1.2, invalidateOnRefresh: true,
      onUpdate: (t) => bar.classList.toggle('bar--film', t.progress < 0.86),
    },
  });
  tl.to('.film__title', { opacity: 0, y: -30, filter: 'blur(6px)', duration: 0.07 }, 0.01)
    .to('.film__cue', { opacity: 0, duration: 0.04 }, 0)
    .to(st, { walk: 1, duration: 0.4 }, 0)
    .to('.op__shade', { opacity: 0, duration: 0.14 }, 0.04)
    .to(st, { push: 1, duration: 0.24 }, 0.4)
    .to(st, { lift: 1, duration: 0.09, ease: 'sine.inOut' }, 0.57)
    .to(st, { close: 1, duration: 0.2, ease: 'power1.in' }, 0.68)
    .fromTo('.op__paper', { opacity: 0 }, { opacity: 1, duration: 0.05 }, 0.83)
    .fromTo('.title > *', { opacity: 0, y: 24, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.08, stagger: 0.012, ease: REEL }, 0.86);
  tl.set({}, {}, 1);
  render();
  matchMedia('(max-aspect-ratio: 1/1)').addEventListener('change', () => { if (pickOpen() !== key) location.reload(); });
  return { measure };
}

function motion() {
  // Lenis, lerp about 0.08: the page glides and settles
  const lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 0.9 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  window.REEL = { lenis };

  // rise and settle: each line fades in, rises 24px and sharpens from a soft blur
  const rise = (els, trigger, delay = 0) => gsap.from(els, {
    opacity: 0, y: 24, filter: 'blur(6px)', duration: 1.2, ease: REEL, stagger: 0.08, delay, clearProps: 'filter',
    ...(trigger ? { scrollTrigger: { trigger, start: 'top 86%' } } : {}),
  });
  rise($$('.film__title > *'), null, 0.3);
  gsap.from('.film__cue', { opacity: 0, duration: 1.2, delay: 1.2 });
  opening();

  // headings rise word by word (life.js), so their blocks leave them out here
  $$('[data-up]').forEach((el) => rise(el.dataset.up === 'self' ? [el] : [...el.children].filter((c) => !c.matches('.h1')), el));
  headings(REEL); tags(); reel(); sheets(REEL); grain();
  guide(`${BASE}img/take/hummingbird.webp`);

  // photographs settle: they arrive a touch close and soft, and ease back as you reach them
  $$('[data-ph]').forEach((el) => {
    const img = $('img', el);
    gsap.fromTo(img, { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom 40%', scrub: 1.2 } });
    gsap.from(el, { opacity: 0, filter: 'blur(8px)', duration: 1.4, ease: REEL, clearProps: 'filter', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  // the sea interlude: the camera drifts slowly over the water as it passes
  $$('[data-pan]').forEach((el) => {
    gsap.fromTo($('img', el), { yPercent: -6, scale: 1.14 }, { yPercent: 6, scale: 1.04, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 1.2 } });
  });
  // the long table: the frame closes down to cinemascope as it comes into view
  $$('[data-pano]').forEach((el) => {
    gsap.fromTo(el, { '--bars': '0%' }, { '--bars': '13%', ease: 'none', scrollTrigger: { trigger: el, start: 'top 90%', end: 'center 50%', scrub: 1.2 } });
    gsap.fromTo($('img', el), { scale: 1.16 }, { scale: 1.02, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 1.2 } });
  });
  // the watercolours bloom onto the paper: from a soft wet edge to sharp
  $$('[data-wc]').forEach((el) => {
    if (el.closest('.reply__done') || el.classList.contains('wc--hummingbird')) return;
    gsap.from(el, { opacity: 0, scale: 0.94, filter: 'blur(10px)', duration: 1.8, ease: REEL, clearProps: 'filter', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  // the hummingbird: see guide() in life.js; it travels down the page and lands by the RSVP

  // the credits crawl up the night, slowly, while the screen holds still
  gsap.fromTo('.credits__roll', { y: () => innerHeight * 0.92 }, {
    y: () => -($('.credits__roll').offsetHeight - innerHeight * 0.62), ease: 'none',
    scrollTrigger: { trigger: '.credits', start: 'top top', end: 'bottom bottom', scrub: 1.2, invalidateOnRefresh: true },
  });

  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const to = a.getAttribute('href');
    lenis.scrollTo(to === '#top' ? 0 : to, { duration: 1.8, offset: to === '#top' ? 0 : -64, easing: (t) => 1 - Math.pow(1 - t, 3) });
  }));
}

// on the wedding days: mark what is rolling now on the call sheet (Goa time)
(function markNow() {
  const now = new Date(Date.now() + (330 + new Date().getTimezoneOffset()) * 60000); // IST, whatever the guest's zone
  const iso = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
  const day = $(`.sheet[data-iso="${iso}"]`);
  if (!day) return;
  const mins = (t) => { const [, h, m, ap] = t.match(/(\d+):(\d+)\s*(AM|PM)/i); return ((+h % 12) + (/pm/i.test(ap) ? 12 : 0)) * 60 + +m; };
  const cur = now.getHours() * 60 + now.getMinutes();
  const timed = $$('[data-t]', day).filter((el) => el.dataset.t && mins(el.dataset.t) <= cur).pop();
  if (timed) { timed.classList.add('is-now'); $('.now', timed).hidden = false; }
})();

// the bar: over the film it is clear; on paper it is Shell; over the credits, night
ScrollTrigger.create({ trigger: '#credits', start: 'top 64px', end: 'bottom top', toggleClass: { targets: '#bar', className: 'bar--night' } });
// the nav marks the scene you are in
NAV.forEach(([id]) => {
  const a = $(`.bar__nav a[href="#${id}"]`);
  ScrollTrigger.create({ trigger: `#${id}`, start: 'top 50%', end: 'bottom 50%', toggleClass: { targets: a, className: 'is-on' } });
});

initRsvp($('#rsvp-form'), { max: W.rsvp.maxGuests, onSealed: () => ScrollTrigger.refresh() });

document.fonts.ready.then(() => {
  document.documentElement.classList.add('lit'); // late-needed images (the mist) may load now
  if (!STILL) motion();
  // still: the film is a plain first frame; the bar turns to ink once it has passed
  else { opening(false); ScrollTrigger.create({ trigger: '.intro__stage', start: 'top top', end: 'bottom 64px', toggleClass: { targets: '#bar', className: 'bar--film' } }); }
  ScrollTrigger.refresh();
  window.REEL = Object.assign(window.REEL || {}, { ready: true });
});
// the loader leaves once the type is in and the film's first frame is ready
finishLoader(Promise.all([document.fonts.ready, $('.op__palms img')?.decode?.().catch(() => {})]));
