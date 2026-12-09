/* ============================================================================
   Rajat & Nimisha · Take One
   The site is the production's own paperwork, handed to a member of the cast
   (Sosh Media, Visual Direction v2). A slate claps (the loader, in index.html);
   scrolling walks the camera through the palms to a card on the sand; the card
   lift it, and its paper becomes the page. Then the paperwork, scene by scene:
   a script page (04), a contact sheet (05), the stripboard and call sheets (06),
   the location map (07), notes (FAQ), the reply card (08) and the credits (09).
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
import { initRsvp, savedReply } from './rsvp.js';
import { finishLoader } from './loader.js';
import { guide, headings } from './life.js';
// where the site lives (/ in dev, /nimraj/ on GitHub Pages); public files are under it
const BASE = import.meta.env.BASE_URL;

gsap.registerPlugin(ScrollTrigger, CustomEase);
// the one easing curve in the brief: slow in, slower out, no bounce
const REEL = CustomEase.create('reel', '0.22,1,0.36,1');

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// *word* = the italic half of a heading; [text](#anchor) = a link to a scene
const em = (s) => esc(s).replace(/\*(.+?)\*/g, '<em>$1</em>');
const md = (s) => esc(s).replace(/\[(.+?)\]\((#[\w-]+)\)/g, '<a href="$2">$1</a>');
const STILL = new URLSearchParams(location.search).has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const two = (n) => String(n).padStart(2, '0');

/* ---------- small pieces -------------------------------------------------- */
// the RN monogram, painted: sea-glass letters, a hummingbird and lilies (Sosh Media's watercolour)
const monogram = (cls = '') => `<img class="mono ${cls}" src="${BASE}img/take/mono.webp" width="400" height="280" alt="" aria-hidden="true" decoding="async">`;
// a hairline either side of a small blush heart
const heart = (cls = '') => `<div class="hr ${cls}" aria-hidden="true"><i></i><svg viewBox="-7 -7 14 14"><path d="M0 4.2C-7.2-1-4.6-6.8 0-3.1 4.6-6.8 7.2-1 0 4.2Z"/></svg><i></i></div>`;
// a scene heading, set like a screenplay's: the scene number hangs in both margins
const sh = (no, id, title, cls = '') => `<h2 class="sh ${cls}" id="${id}"><span class="sh__no" aria-hidden="true">${no}</span><span class="sh__t h1">${em(title)}</span><span class="sh__no sh__no--r" aria-hidden="true">${no}</span></h2>`;
// breathing shadows: the painted palm frond, cast as a soft shadow that drifts over the paper
// a seam between two scenes: the light changes over a few steps of scroll instead of cutting,
// with the shade of a palm drifting slowly behind and the next scene's sprig passing in front
const seam = (tone, { paint: n = null, side = 'r', shadow = n ? (side === 'r' ? 'l' : 'r') : 'l' } = {}) => `<div class="seam seam--${tone}" aria-hidden="true">
  ${shadow ? `<div class="seam__shade seam__shade--${shadow}" data-par="-0.18"><img class="palmshade palmshade--${shadow}" src="${BASE}img/take/frond.webp" alt="" loading="lazy" decoding="async"></div>` : ''}
  ${n ? `<div class="seam__paint seam__paint--${side} seam__paint--${n}" data-par="0.45">${paint(n)}</div>` : ''}
</div>`;
// where the page's paper meets a night scene: no fade, a torn cotton-paper edge laid over it
// (down: the paper above hangs over the scene below; up: the paper below reaches over the scene above)
const tear = (dir, tone = 'shell', { paint: n = null, side = 'l' } = {}) => `<div class="tear tear--${dir} tear--${tone}" aria-hidden="true"><div class="tear__edge"><i></i></div>${n ? `<div class="seam__paint seam__paint--${side} seam__paint--${n}" data-par="0.45">${paint(n)}</div>` : ''}</div>`;
const shade = (side = 'r') => `<img class="palmshade palmshade--${side}" src="${BASE}img/take/frond.webp" alt="" aria-hidden="true" loading="lazy" decoding="async">`;
// the set dressing on a scene's edges: painted palm fronds and flowers, and the fronds' soft
// shadows, each drifting at its own depth as the scene passes, so every scene is framed in greenery
const FL = { leaf: 'frond', shadow: 'frond', night: 'frond', jasmine: 'jasmine', tulips: 'tulips', lily: 'lily' };
const flank = (kind, side, at, { r = 0, d = 90 } = {}) => `<div class="flank flank--${side} flank--${kind}" style="--at:${at};--r:${r}deg" data-drift="${d}" aria-hidden="true"><img src="${BASE}img/take/${FL[kind]}.webp" alt="" loading="lazy" decoding="async"></div>`;
// a flower tucked into the corner of a card, the way stationery is sent with a sprig in it
const tuck = (n, corner) => `<img class="tuck tuck--${corner} tuck--${n}" src="${BASE}img/take/${n}.webp" alt="" aria-hidden="true" loading="lazy" decoding="async">`;
// a drawn icon, one stroke weight throughout
const ICON = {
  plus: '<path d="M8 2v12M2 8h12"/>',
  arrow: '<path d="M2 8h11M9 4l4 4-4 4"/>',
  out: '<path d="M6 3H3v10h10v-3M9 2h5v5M14 2 7 9"/>',
  cal: '<path d="M2.5 4h11v9.5h-11zM2.5 7h11M5.5 2v3M10.5 2v3"/>',
  copy: '<path d="M5 5h8v9H5zM3 11V2h8"/>',
  close: '<path d="M3 3l10 10M13 3 3 13"/>',
};
const icon = (n) => `<svg class="ic" viewBox="0 0 16 16" aria-hidden="true">${ICON[n]}</svg>`;

/* ---------- time, Goa time -------------------------------------------------- */
const mins = (t) => { const m = t && t.match(/(\d+):(\d+)\s*(AM|PM)/i); return m ? ((+m[1] % 12) + (/pm/i.test(m[3]) ? 12 : 0)) * 60 + +m[2] : null; };
const at = (iso, t) => new Date(new Date(`${iso}T00:00:00+05:30`).getTime() + mins(t) * 60000);
const stamp = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
// an .ics file for one event (or several), as a data: link the phone opens in its calendar
function ics(evs) {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Rajat & Nimisha//Take One//EN', 'CALSCALE:GREGORIAN'];
  for (const e of evs) {
    const s = at(e.iso, e.time);
    let f = e.until ? at(e.iso, e.until) : new Date(s.getTime() + 2 * 3600000);
    if (f <= s) f = new Date(f.getTime() + 86400000); // runs past midnight
    lines.push('BEGIN:VEVENT', `UID:${e.id}-${e.iso}@rajat-nimisha`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(s)}`, `DTEND:${stamp(f)}`,
      `SUMMARY:${e.name} · Rajat & Nimisha`, `LOCATION:${[e.venue, W.venue.name, W.venue.area].filter(Boolean).join(', ')}`, 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(lines.join('\r\n'))}`;
}

/* ---------- the top bar ---------------------------------------------------- */
const SCENES = [['invite', '04', 'The invitation'], ['cast', '05', 'The cast'], ['callsheets', '06', 'Call sheets'], ['goa', '07', 'Goa'], ['faq', 'FAQ', 'Good to know'], ['rsvp', '08', 'Reply']];
const NAV = [['cast', 'The Cast'], ['callsheets', 'Call Sheets'], ['goa', 'Goa'], ['faq', 'FAQ']];
function bar() {
  return `<a class="bar__mark" href="#top" aria-label="Back to the start">R <i>&amp;</i> N</a>
    <nav class="bar__nav" aria-label="Scenes">${NAV.map(([id, l]) => `<a href="#${id}">${l}</a>`).join('')}</nav>
    <span class="bar__tc" aria-hidden="true">TC <span data-tc>00:00:00:00</span></span>
    <button class="bar__menu" type="button" aria-expanded="false" aria-controls="menu"><span>Scenes</span></button>
    <a class="bar__rsvp" href="#rsvp">RSVP</a>`;
}
// on a phone: the scene list, as a shot list on the night
function menu() {
  return `<nav class="menu" id="menu" aria-label="Scenes" hidden>
    <ol>${SCENES.map(([id, no, l]) => `<li><a href="#${id}"><span>${no}</span>${esc(l)}</a></li>`).join('')}</ol>
    <p class="menu__foot">${esc(W.dates.long)} · Goa</p>
  </nav>`;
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
        <i class="op__cast"></i>
        <div class="op__card"><div class="op__face"></div><i class="op__sun"></i></div>
        <img class="op__hands" src="${BASE}img/open/card-hands.webp" alt="" decoding="async">
        <picture class="op__l op__palms">${src('palms')} alt="" fetchpriority="high" decoding="async"></picture>
        <i class="op__shade"></i>
        <i class="op__paper"></i>
      </div>
      <p class="vh">A path between the palms opens onto a beach in Goa; an invitation lies on the sand, rises up to the camera and becomes this page.</p>
      <div class="film__title">
        <p class="film__pre">${esc(W.coldOpen.titleCard)}</p>
        <h1 class="film__names">${esc(W.couple.a)} <em>&amp;</em> ${esc(W.couple.b)}</h1>
        <p class="film__date">${esc(W.dates.long)}<span> · </span><span>Goa</span></p>
      </div>
      <p class="film__cue" aria-hidden="true"><span>Scroll</span><i></i></p>
      <div class="title">
        <div class="title__dress" aria-hidden="true">
          <i class="title__frame"></i>
          <div class="bq bq--tl"><img class="bq__frond" src="${BASE}img/take/frond.webp" alt=""><img class="bq__jasmine" src="${BASE}img/take/jasmine.webp" alt=""></div>
          <div class="bq bq--br"><img class="bq__frond" src="${BASE}img/take/frond.webp" alt=""><img class="bq__tulips" src="${BASE}img/take/tulips.webp" alt=""><img class="bq__lily" src="${BASE}img/take/lily.webp" alt=""></div>
        </div>
        <div class="title__card">
          ${monogram('mono--title')}
          <p class="title__inv"><span>You are</span> Invited</p>
          ${heart('hr--title')}
          <p class="title__req">The ${esc(W.families.a)} &amp; ${esc(W.families.b)} families request the pleasure of your company at the wedding of</p>
          <p class="title__names">${esc(W.couple.a)} <em>&amp;</em> ${esc(W.couple.b)}</p>
          <p class="title__when">Friday 26 &amp; Saturday 27 February 2027<span> · </span><span>Dallas Beach Resort, Goa</span></p>
        </div>
      </div>
    </div>
  </section>`;
}

/* ---------- pictures and paint --------------------------------------------- */
// The photographs and watercolours come from Sosh Media's direction (Draft 2): one roll
// of film, one painter. Photos have a small and a large cut; widths for srcset.
const PH = { golden: 1344, table: 1600, sea: 1600, tuberose: 1440, palmlight: 1440, paper: 1440, palms: 1195, verandah: 1600, villa: 1600, mandap: 1600, wcbeach: 1440 };
const pic = (n, alt, sizes = '100vw') => `<img src="${BASE}img/take/${n}-sm.webp" srcset="${BASE}img/take/${n}-sm.webp 800w, ${BASE}img/take/${n}-lg.webp ${PH[n]}w" sizes="${sizes}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
// a watercolour, painted straight onto the paper (no box): one per screen
const paint = (n, cls = '') => `<img class="wc wc--${n} ${cls}" src="${BASE}img/take/${n}.webp" alt="" aria-hidden="true" loading="lazy" decoding="async" data-wc>`;

/* ---------- scene 04: the invitation, as a page of the script ---------------- */
function invitation() {
  const I = W.invitation;
  return `<section class="scn scn--invite" id="invite" aria-labelledby="invite-t">
    ${shade('r')}${flank('leaf', 'l', '52%', { r: -10, d: 110 })}${flank('shadow', 'r', '74%', { r: -24, d: 60 })}
    <div class="wrap">
      ${sh('04', 'invite-t', I.title)}
      <div class="inv">
        <figure class="inv__ph" data-ph>
          ${pic('paper', 'The invitation on cotton paper, painted with a hummingbird and tulips, beside jasmine, a ribbon and an old key, in the late sun', '(min-width: 900px) 38vw, 88vw')}
        </figure>
        <article class="script" data-up>
          ${paint('lily')}
          <i class="script__holes" aria-hidden="true"></i>
          <p class="script__fade">Fade in:</p>
          <p class="script__slug"><span>4</span>${esc(I.slug)}<span>4</span></p>
          <p class="script__act">${esc(I.action)}</p>
          <p class="script__cue">${esc(I.cue)}</p>
          <p class="script__par">${esc(I.parenthetical)}</p>
          <div class="script__dlg">${I.note.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
          <p class="script__cut">Cut to:</p>
        </article>
      </div>
      <div class="cd" role="timer" aria-label="Time until the Haldi, the first event">
        <p class="cd__l"><b>${esc(I.countdownLabel)}</b><span>${esc(I.countdownWhen)}</span></p>
        <div class="cd__n">${[['d', 'Days'], ['h', 'Hours'], ['m', 'Minutes'], ['s', 'Seconds']].map(([k, l]) => `<p class="cd__u"><b data-cd="${k}">00</b><span>${l}</span></p>`).join('')}</div>
      </div>
    </div>
  </section>`;
}

/* ---------- a cut: the sea, letterboxed, with a subtitle -------------------- */
function interlude() {
  return `<section class="cut" aria-label="An interlude: the sea">
    <figure class="cut__ph" data-pan>${pic('sea', 'Sea-glass water running up over warm sand')}</figure>
    <p class="cut__burn" aria-hidden="true"><span>SC. 04A</span><span>EXT. The sea · late sun</span></p>
  </section>`;
}

/* ---------- scene 05: the cast, on a contact sheet ---------------------------- */
// until the couple send their own photos, the sheet holds stills from the direction;
// the grease-pencil loop marks the take the editor would print
const STAND = [['tuberose', 'Hands holding a stem of tuberose'], ['palmlight', 'Palm light on a warm wall'], ['table', 'A long table laid on the sand'], ['verandah', 'A shaded verandah by the sea'], ['villa', 'A white villa among the palms'], ['sea', 'Water running up over the sand']];
function cast() {
  const S = W.story;
  const own = S.frames.filter((f) => f.img);
  const frames = own.length ? own.map((f) => ({ src: `${BASE}img/story/${f.img}.webp`, alt: f.caption || '', year: f.year })) : STAND.map(([n, alt]) => ({ n, alt }));
  return `<section class="scn scn--night" id="cast" aria-labelledby="cast-t">
    ${flank('night', 'r', '2%', { r: -6, d: 70 })}${flank('night', 'l', '58%', { r: 14, d: 120 })}
    <div class="wrap">
      ${sh('05', 'cast-t', S.title)}
      <p class="body cast__lede" data-up="self">${esc(S.intro)}</p>
      <div class="contact" data-up="self">
        <ol class="contact__strip" aria-label="Photographs">${frames.map((f, i) => `<li class="contact__f${i === 1 ? ' is-picked' : ''}">
          <span class="contact__no" aria-hidden="true">${14 + i}${i % 2 ? 'A' : ''}</span>
          <div class="contact__ph">${f.src ? `<img src="${f.src}" alt="${esc(f.alt)}" loading="lazy">` : pic(f.n, f.alt, '(min-width: 900px) 28vw, 72vw')}</div>
          ${i === 1 ? '<svg class="contact__loop" viewBox="0 0 200 160" aria-hidden="true"><path d="M104 9C58 5 14 22 9 70c-5 47 38 82 97 80 58-2 89-34 86-77C189 28 151 6 97 13 84 15 74 20 66 25"/></svg>' : ''}
        </li>`).join('')}</ol>
      </div>
      <p class="contact__hint" aria-hidden="true">Swipe the strip</p>
    </div>
  </section>`;
}

/* ---------- scene 06: the stripboard and the call sheets ----------------------- */
const EV = Object.fromEntries(W.events.map((e) => [e.id, e]));
const span = (it) => (it.time ? `${it.time}${it.until ? ` – ${it.until}` : ''}` : 'To be confirmed');
// the stripboard's own words: inside or out, and the light it is in
const light = (t) => { const m = mins(t); return m == null ? null : m < 17 * 60 ? 'Day' : m < 19 * 60 ? 'Dusk' : 'Night'; };
const ie = (v) => (v ? (/hall|room/i.test(v) ? 'Int.' : 'Ext.') : null);

function strip(it, d, n) {
  const e = it.event && EV[it.event];
  if (!e) {
    return `<li class="strip strip--minor" data-t="${it.time || ''}"><time>${esc(it.time || 'TBC')}</time><span>${esc(it.name)}${it.note ? ` <i>${esc(it.note)}</i>` : ''}<b class="now" hidden>Rolling now</b></span></li>`;
  }
  const w = e.wardrobe, lt = light(it.time);
  const row = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
  // costume department swatches: little squares of cloth, named
  const sw = w ? `<ul class="sw" aria-label="Colours to wear">${w.chips.map((c) => `<li><i style="--c:${c.hex}"></i>${esc(c.name)}</li>`).join('')}</ul>` : '';
  const forbid = w && w.forbid ? `<p class="call__no"><i style="--c:${w.forbid.hex}"></i><span><b>No ${esc(w.forbid.name.toLowerCase())}, please.</b> ${esc(w.forbid.reason)}</span></p>` : '';
  const cal = it.time ? `<a class="act" href="${ics([{ ...it, ...e, iso: d.iso, time: it.time, until: it.until }])}" download="${e.id}.ics">${icon('cal')}<span>Add to calendar</span></a>` : '';
  return `<li class="strip strip--${(lt || 'tbc').toLowerCase()}" id="${e.id}" data-t="${it.time || ''}">
    <details>
      <summary>
        <span class="strip__no" aria-hidden="true">${n}</span>
        <time class="strip__time">${esc(span(it))}</time>
        <span class="strip__what"><b class="strip__name">${esc(e.name)}</b><span class="strip__kick">${esc(e.kicker)}</span><b class="now" hidden>Rolling now</b></span>
        <span class="strip__where">${esc(e.venue || 'Place to be confirmed')}</span>
        <span class="strip__set" aria-hidden="true">${[ie(e.venue), lt].filter(Boolean).join(' ')}</span>
        <span class="strip__open"><span class="vh">Call sheet for ${esc(e.name)}</span>${icon('plus')}</span>
      </summary>
      <div class="call">
        <dl class="rows">
          ${row('Call time', `<span class="t">${esc(span(it))}</span>`)}
          ${row('Location', e.venue ? `${esc(e.venue)}, ${esc(W.venue.name)}` : 'To be confirmed')}
          ${row('Wardrobe', w ? esc(w.line) : 'To follow')}
        </dl>
        ${w ? `${sw}${forbid}<p class="call__more">${esc(w.detail)}</p>` : ''}
        <p class="call__acts">${cal}<a class="act" href="${W.venue.mapsUrl}" target="_blank" rel="noopener">${icon('out')}<span>Directions</span></a></p>
      </div>
    </details>
  </li>`;
}

function board(d, i) {
  const wrapDay = !d.items.some((it) => it.event);
  let n = 0;
  return `<section class="board${wrapDay ? ' board--wrap' : ''}" data-iso="${d.iso}" aria-labelledby="day-${i + 1}" data-up="self">${i === 0 ? tuck('jasmine', 'tl') : i === 1 ? tuck('tulips', 'tr') : ''}
    <h3 class="board__head" id="day-${i + 1}"><span class="board__day">${wrapDay ? 'Farewell' : `Day ${['one', 'two', 'three'][i]}`}</span><span class="board__date">${esc(d.date)} 2027</span></h3>
    <ol class="strips">${d.items.map((it) => strip(it, d, it.event ? `6.${i + 1}${String.fromCharCode(65 + n++)}` : '')).join('')}</ol>
  </section>`;
}

function callSheets() {
  return `<section class="scn" id="callsheets" aria-labelledby="cs-t">
    ${flank('leaf', 'r', '1%', { r: 12, d: 120 })}${flank('shadow', 'l', '28%', { r: 20, d: 60 })}${flank('leaf', 'l', '64%', { r: -16, d: 140 })}${flank('shadow', 'r', '80%', { r: -18, d: 60 })}
    <div class="wrap">
      ${sh('06', 'cs-t', 'Two days *in Goa*')}
      <p class="body cs__lede" data-up="self">Tap an event for its time, its place and what to wear. All times are Goa time.</p>
      <figure class="pano" data-pano>
        <div class="pano__ph">${pic('table', 'A long table laid on the sand at dusk: tuberose, candles and cane chairs, the sea behind', '(min-width: 1240px) 1180px, 100vw')}</div>
        <figcaption class="pano__burn"><span>EXT. By the sea · dusk</span><span>Day 02</span></figcaption>
      </figure>
      <div class="boards">${W.days.map(board).join('')}</div>
    </div>
  </section>`;
}

/* ---------- scene 07: location, on the crew's map ------------------------------ */
// North Goa, roughly to scale: the coast, the two airports and the resort
const geo = (lat, lon) => [((lon - 73.62) / 0.33) * 280 + 20, ((15.8 - lat) / 0.5) * 320 + 20].map((v) => +v.toFixed(1));
function map() {
  const coast = [[15.8, 73.665], [15.64, 73.712], [15.54, 73.755], [15.47, 73.79], [15.4, 73.8], [15.3, 73.86]].map(([a, b]) => geo(a, b));
  const sea = `M0 0H${coast[0][0]}${coast.map(([x, y]) => `L${x} ${y}`).join('')}L${coast.at(-1)[0]} 360H0Z`;
  const line = `M${coast.map(([x, y]) => `${x} ${y}`).join('L')}`;
  const V = geo(15.64, 73.716);
  const air = [{ ...W.airports[0], p: geo(15.722, 73.865), dx: 10, dy: -8, a: 'start' }, { ...W.airports[1], p: geo(15.381, 73.831), dx: 12, dy: 18, a: 'start' }];
  return `<figure class="map" data-up="self">
    <svg viewBox="0 0 320 360" role="img" aria-labelledby="map-t">
      <title id="map-t">Map of North Goa: Dallas Beach Resort on the coast at Ashvem; Mopa airport 33 km by road to the north-east; Dabolim airport 59 km to the south.</title>
      <path class="map__sea" d="${sea}"/>
      <path class="map__coast" d="${line}"/>
      <text class="map__lbl map__lbl--sea" x="34" y="250">Arabian Sea</text>
      ${air.map((a) => `<path class="map__route" d="M${a.p[0]} ${a.p[1]}L${V[0]} ${V[1]}"/>
        <circle class="map__air" cx="${a.p[0]}" cy="${a.p[1]}" r="5"/>
        <text class="map__lbl" x="${a.p[0] + a.dx}" y="${a.p[1] + a.dy}" text-anchor="${a.a}"><tspan font-weight="700">${esc(a.name)} ${a.code}</tspan><tspan x="${a.p[0] + a.dx}" dy="13">${a.km} km by road</tspan></text>`).join('')}
      <circle class="map__ring" cx="${V[0]}" cy="${V[1]}" r="11"/>
      <circle class="map__here" cx="${V[0]}" cy="${V[1]}" r="5"/>
      <text class="map__lbl map__lbl--here" x="${V[0] + 16}" y="${V[1] + 4}">The resort</text>
    </svg>
    <figcaption>North Goa, roughly to scale.</figcaption>
  </figure>`;
}

function goa() {
  const v = W.venue;
  return `<section class="scn scn--sand" id="goa" aria-labelledby="goa-t">
    ${flank('shadow', 'l', '4%', { r: 16, d: 60 })}${flank('leaf', 'r', '70%', { r: -12, d: 130 })}
    <div class="wrap">
      ${sh('07', 'goa-t', `${v.name}, *Goa*`)}
      <div class="loc">
        ${map()}
        <div class="loc__txt" data-up>
          <p class="body loc__line">${esc(v.line)}.</p>
          <dl class="rows rows--read">
            <div><dt>Address</dt><dd>${esc(v.name)}, ${esc(v.area)} <button class="act act--inline" type="button" data-copy="${esc(`${v.name}, ${v.area}`)}">${icon('copy')}<span>Copy</span></button></dd></div>
            <div><dt>Stay</dt><dd>${v.stay ? esc(v.stay) : 'Room details to follow'}</dd></div>
            <div><dt>Weather</dt><dd>${esc(v.weather)}</dd></div>
          </dl>
          <ul class="air">${W.airports.map((a) => `<li><a href="${a.directions}" target="_blank" rel="noopener"><span><b>From ${esc(a.name)} (${a.code})</b>${a.km} km, ${esc(a.time)} by car</span>${icon('arrow')}<span class="vh"> (directions open in Google Maps)</span></a></li>`).join('')}</ul>
          <a class="btn btn--inline" href="${v.mapsUrl}" target="_blank" rel="noopener">${icon('out')}<span>Open in Maps</span></a>
        </div>
      </div>
    </div>
  </section>`;
}

/* ---------- FAQ: notes for the cast -------------------------------------------- */
function faq() {
  const c = W.contact;
  return `<section class="scn" id="faq" aria-labelledby="faq-t">
    ${flank('leaf', 'l', '6%', { r: 8, d: 120 })}${flank('shadow', 'r', '44%', { r: -22, d: 60 })}
    <div class="wrap faq">
      <header class="faq__head" data-up>
        ${sh('—', 'faq-t', 'Good to *know*', 'sh--plain')}
        <p class="body faq__lede">${c ? `Anything else, ask ${esc(c.name)} on <a href="https://wa.me/${c.phone.replace(/\D/g, '')}" target="_blank" rel="noopener">WhatsApp, ${esc(c.phone)}</a>.` : 'The questions guests ask most. We’ll add to these as plans are confirmed.'}</p>
      </header>
      <div class="faq__list" data-up>
        ${W.faq.map((q) => `<details class="qa"><summary><span>${esc(q.q)}</span>${icon('plus')}</summary><p class="body">${md(q.a)}</p></details>`).join('')}
      </div>
    </div>
  </section>`;
}

/* ---------- scene 08: confirm your call time ------------------------------------- */
function rsvp() {
  const R = W.rsvp;
  const err = (n) => `<p class="ln__err" id="err-${n}"></p>`;
  return `<section class="scn scn--dune" id="rsvp" aria-labelledby="rsvp-t">
    ${flank('shadow', 'l', '4%', { r: 18, d: 60 })}${flank('leaf', 'r', '78%', { r: 16, d: 130 })}
    <div class="wrap rs">
      <header class="rs__head" data-up>
        ${sh('08', 'rsvp-t', R.title)}
        <p class="body rs__by">Kindly reply by <b>${esc(R.deadline)}</b>, whether or not you can come. It takes a minute, and it helps us set the right number of chairs on the sand.</p>
      </header>
      ${paint('hummingbird')}
      <form class="slip" id="rsvp-form" novalidate data-up="self">
        ${tuck('lily', 'tr')}
        <header class="slip__bar"><b>Call time</b><span>Confirmation</span><span class="slip__sc">SC. 08</span></header>
        <div class="slip__in">
          <p class="reply__err" role="alert"></p>
          <div class="reply__body">
            <div class="ln"><label class="ln__k" for="f-name">Your name</label><input id="f-name" name="name" autocomplete="name" maxlength="120" aria-describedby="err-name" required>${err('name')}</div>
            <fieldset class="ln ln--set"><legend class="ln__k">Will you join us?</legend>
              <div class="pick">
                <label><input type="radio" name="coming" value="yes"><span>Joyfully, yes</span></label>
                <label><input type="radio" name="coming" value="no"><span>Sadly, can’t make it</span></label>
              </div>${err('coming')}
            </fieldset>
            <div class="reply__yes" hidden>
              <fieldset class="ln ln--set"><legend class="ln__k">Which days</legend>
                <div class="ticks">${R.days.map((d) => `<label class="tick"><input type="checkbox" name="${d.key}"><span><i></i><b>${esc(d.label)} · ${esc(d.date)}</b><em>${esc(d.what)}</em></span></label>`).join('')}</div>${err('days')}
              </fieldset>
              <div class="ln"><label class="ln__k" for="f-guests">How many of you, with you</label>
                <div class="step"><button type="button" data-step="-1" aria-label="One fewer">−</button><input id="f-guests" name="guests" type="number" inputmode="numeric" min="1" max="${R.maxGuests}" value="1" aria-describedby="err-guests"><button type="button" data-step="1" aria-label="One more">+</button></div>${err('guests')}
              </div>
              <fieldset class="ln ln--set"><legend class="ln__k">Food</legend>
                <div class="pick pick--three">${R.food.map((o) => `<label><input type="radio" name="food" value="${esc(o.value)}"><span>${esc(o.label)}</span></label>`).join('')}</div>
                <p class="ln__help">Coming as a mixed party? Choose for most of you, and tell us the rest in the note.</p>${err('food')}
              </fieldset>
            </div>
            <div class="ln"><label class="ln__k" for="f-note">A note <em>(optional)</em></label><textarea id="f-note" name="note" maxlength="1000" rows="2"></textarea>${err('note')}</div>
            <button class="btn" type="submit"><span>${esc(R.submit)}</span></button>
            <p class="small reply__preview" hidden>Preview: replies are not saved yet.</p>
          </div>
          <div class="reply__done" hidden tabindex="-1">
            <p class="reply__wrap">${esc(R.wrap)}</p>
            <p class="h2 reply__thanks">Thank you, <span class="reply__name"></span>.</p>
            <dl class="rows reply__recap"></dl>
            <p class="body reply__sub"></p>
            <p class="reply__acts"><a class="act reply__cal" href="#" download="rajat-nimisha.ics">${icon('cal')}<span>Add both days to your calendar</span></a><button class="act reply__again" type="button">${icon('arrow')}<span>Change my reply</span></button></p>
          </div>
        </div>
      </form>
    </div>
  </section>`;
}

/* ---------- scene 09: end credits ------------------------------------------ */
// set like a film's crawl: the role on the left of a centre line, the name on the right
const CREDITS = () => [
  ['Produced by', 'The Dhir &amp; Jadhav families'],
  ['On location', `${esc(W.venue.name)}<br>${esc(W.venue.area)}`],
  ['Principal photography', '26 &amp; 27 February 2027'],
  ['Wardrobe', 'Yours. See the <a href="#callsheets">call sheets</a>'],
  ['Weather', 'Goa, in February'],
];
function credits() {
  return `<footer class="credits" id="credits" aria-label="End credits">
    ${flank('night', 'l', '8%', { r: 10, d: 160 })}${flank('night', 'r', '48%', { r: -10, d: 200 })}
    <div class="credits__view">
      <div class="credits__roll">
        <div class="cr__lead"><p class="cr__role">Starring</p><p class="cr__star">${esc(W.couple.a)} <i>&amp;</i> ${esc(W.couple.b)}</p></div>
        <dl class="cr__list">${CREDITS().map(([r, n]) => `<div><dt>${r}</dt><dd>${n}</dd></div>`).join('')}</dl>
        <div class="cr__and"><p class="cr__role">And</p><p class="cr__you">You, for being in it</p></div>
        <div class="cr__end">
          <p class="cr__state" data-state></p>
          <p class="cr__links"><a href="#rsvp" data-state-link>Reply by ${esc(W.rsvp.deadline)}</a><a href="#top">Back to the start</a></p>
          <p class="cr__fade">Fade out.</p>
        </div>
      </div>
    </div>
  </footer>`;
}

$('#bar').innerHTML = bar();
$('#bar').insertAdjacentHTML('afterend', menu());
$('#p').innerHTML = intro() + invitation()
  + tear('down') + interlude() + cast()
  + tear('up', 'shell', { paint: 'jasmine', side: 'l' }) + callSheets()
  + seam('sand', { paint: 'frond', side: 'r' }) + goa()
  + seam('unsand', { paint: 'tulips', side: 'l' }) + faq()
  + seam('dune', { shadow: 'r' }) + rsvp()
  + tear('down', 'dune') + credits();

// the countdown to the Haldi (Goa time is in the date itself)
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
    if (!left) { $('.cd').classList.add('is-done'); $('.cd__l b').textContent = Date.now() > Date.parse('2027-02-28T12:00:00+05:30') ? 'Thank you for being in it' : 'Rolling now'; return; }
    setTimeout(tick, 1000 - (Date.now() % 1000));
  };
  tick();
})();

// the timecode in the bar: where the guest is in the reel (4 minutes at 24 fps)
(function timecode() {
  const el = $('[data-tc]'), { fps, seconds } = W.runtime;
  let queued = false;
  const set = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const f = Math.round((max > 0 ? scrollY / max : 0) * seconds * fps);
    const s = Math.floor(f / fps);
    el.textContent = `${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}:${two(f % fps)}`;
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(set); } }, { passive: true });
  set();
})();

// the scene list on a phone
(function sceneMenu() {
  const btn = $('.bar__menu'), nav = $('#menu');
  const set = (open) => {
    btn.setAttribute('aria-expanded', open);
    nav.hidden = !open;
    document.documentElement.classList.toggle('menu-on', open);
    window.REEL?.lenis?.[open ? 'stop' : 'start']();
    if (open) $('a', nav).focus();
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !nav.hidden) { set(false); btn.focus(); } });
})();

// copy the address, for a taxi driver
$$('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
  const label = $('span', b);
  try { await navigator.clipboard.writeText(b.dataset.copy); label.textContent = 'Copied'; } catch { label.textContent = 'Press and hold to copy'; }
  setTimeout(() => { label.textContent = 'Copy'; }, 2400);
}));

// the credits end on the guest's own reply
function creditState() {
  const r = savedReply();
  const el = $('[data-state]'), link = $('[data-state-link]');
  if (!r) { el.textContent = `Your reply: not sent yet.`; link.hidden = false; return; }
  el.textContent = r.coming ? `Your reply: joining us${r.days ? `, ${r.days}` : ''}. See you on set.` : 'Your reply: can’t make it. You’ll be missed.';
  link.hidden = true;
}
creditState();

document.documentElement.classList.add(STILL ? 'still' : 'm');
const BAR = $('#bar');
BAR.classList.add('bar--film'); // the page opens on the film

/* ---------- motion -------------------------------------------------------- */
// Where things are in each frame, as fractions of the frame (measured on the frames
// in public/img/open). gap: the opening at the end of the palm path, and the horizon
// seen through it. horizon: on the beach. card: the spot in the sand where the card
// lies (its centre, and the width and depth it covers there); the photographs hold no
// card of their own, the card is paper on the page so it can rise.
const OPEN = {
  d: { w: 1344, h: 752, gap: { x: 0.4855, y: 0.462 }, horizon: 0.278, card: { x: 0.5004, y: 0.786, w: 0.0796, h: 0.0718 } },
  m: { w: 752, h: 1344, gap: { x: 0.4916, y: 0.498 }, horizon: 0.379, card: { x: 0.4993, y: 0.6626, w: 0.1423, h: 0.0394 } },
};
const pickOpen = () => (matchMedia('(max-aspect-ratio: 1/1)').matches && innerWidth < 1024 ? 'm' : 'd');
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (t) => Math.min(1, Math.max(0, t));
const CARD = 7 / 5; // a landscape invitation, 7 by 5
// card-hands.webp (1280 x 563): where the card's lower edge falls in it, and how wide it is
const HANDS = { x: 367, y: 75, cw: 546, h: 563 };

function opening(scrub = true) {
  // in still mode the stage also holds the title card, so the frame is measured on its own box
  const box = scrub ? $('.intro__stage') : $('.op');
  const beach = $('.op__beach'), palms = $('.op__palms');
  const card = $('.op__card'), face = $('.op__face'), sun = $('.op__sun'), cast = $('.op__cast');
  const hands = $('.op__hands');
  // the card carries the page's own monogram, words and heart: once it has risen they are the page's
  const kids = [...document.querySelectorAll('.title__card > *')];
  const lead = kids.slice(0, 3), rest = kids.slice(3);
  const st = { walk: 0, push: 0, lift: 0 };
  let G = {}, F;
  const smooth = (t) => t * t * (3 - 2 * t);

  const measure = () => {
    // the phone and desktop frames swap with the screen's shape (the <picture> does the same)
    F = OPEN[pickOpen()];
    const W = box.clientWidth, H = box.clientHeight;
    const c = cover(F.w, F.h, W, H);
    const at = (x, y) => ({ x: c.dx + x * c.dw, y: c.dy + y * c.dh });
    for (const el of [beach, palms]) Object.assign(el.style, { width: `${c.dw}px`, height: `${c.dh}px`, left: `${c.dx}px`, top: `${c.dy}px` });
    const gap = at(F.gap.x, F.gap.y);
    const spot = at(F.card.x, F.card.y);
    const sea = at(F.card.x, F.horizon);
    // closing on the card in the sand: as close as the frame allows while the sea stays in
    // shot (a band of it under the bar) and the card stays clear of the bottom edge
    const fall = spot.y - sea.y;
    const top = H * 0.13, low = H * 0.8;
    const zPush = Math.max(1.12, Math.min(1.7, (low - top) / fall));
    // the card at full size: a sheet that covers the screen, centred on it
    const cw = Math.max(W, H * CARD) * 1.02, ch = cw / CARD;
    const L = (W - cw) / 2, T = (H - ch) / 2;
    Object.assign(card.style, { width: `${cw}px`, height: `${ch}px` });
    // copy the page's monogram, words and heart onto the card, exactly where they sit on the page
    const b0 = box.getBoundingClientRect();
    face.replaceChildren(...lead.map((el) => {
      const r = el.getBoundingClientRect(), k = el.cloneNode(true);
      k.removeAttribute('style');
      Object.assign(k.style, { position: 'absolute', margin: '0', left: `${r.left - b0.left - L}px`, top: `${r.top - b0.top - T}px`, width: `${r.width}px`, height: `${r.height}px` });
      return k;
    }));
    G = {
      W, H, c, gap, spot, zPush, cw, ch,
      to: { x: W / 2, y: Math.min(spot.y, top + fall * zPush) },
      // lying in the sand, seen from standing height: how far it is tipped away from the camera
      tilt: Math.acos(Math.min(0.95, (F.card.h * c.dh) / (F.card.w * c.dw) * CARD)) * 180 / Math.PI,
    };
    palms.style.transformOrigin = `${gap.x - c.dx}px ${gap.y - c.dy}px`;
    render();
  };

  // place a full-frame layer: scale S about frame point (px, py), drawn at screen point (sx, sy);
  // at cover size or more it never shows an edge. Returns where that point ends up on screen.
  function place(el, S, px, py, sx, sy) {
    const { c, W, H } = G;
    let bx = sx - (px - c.dx) * S, by = sy - (py - c.dy) * S;
    if (S >= 1) {
      bx = Math.min(0, Math.max(W - c.dw * S, bx));
      by = Math.min(0, Math.max(H - c.dh * S, by));
    }
    el.style.transform = `translate(${(bx - c.dx).toFixed(2)}px, ${(by - c.dy).toFixed(2)}px) scale(${S.toFixed(4)})`;
    return { x: bx + (px - c.dx) * S, y: by + (py - c.dy) * S };
  }
  const blur = (el, px) => { el.style.filter = px > 0.05 ? `blur(${px.toFixed(2)}px)` : 'none'; };

  function render() {
    const { spot, c, cw, ch } = G;
    if (!c) return;
    // 1. the walk: the palms pass either side of the camera and lose focus; the beach is
    //    already there behind them, full frame, so the dissolve never shows an edge
    const w = st.walk;
    palms.style.transform = `scale(${(1 + Math.pow(w, 2) * 4.2).toFixed(4)})`;
    palms.style.opacity = 1 - smooth(clamp01((w - 0.5) / 0.45));
    blur(palms, smooth(clamp01((w - 0.2) / 0.6)) * 7);
    // 2. out onto the beach and in towards the card; it keeps drifting in while the card rises
    const pe = smooth(st.push), l = st.lift;
    const S = lerp(1.04, G.zPush, pe) * (1 + 0.05 * smooth(l));
    const on = place(beach, S, spot.x, spot.y, lerp(spot.x, G.to.x, pe), lerp(spot.y, G.to.y, pe));
    // the lens holds the card in focus as it comes close, and lets the beach go soft behind it
    blur(beach, smooth(clamp01(l / 0.7)) * 7);
    // 3. the card rises: it lifts out of the sand, turns to face the camera, and comes up to
    //    meet it until its paper is the page. Its size grows evenly on a log scale, so the
    //    approach never lurches; it is upright by the halfway mark.
    const s0 = (F.card.w * c.dw * S) / cw;
    const s = s0 * Math.pow(1 / s0, smooth(l));
    const tilt = G.tilt * (1 - smooth(clamp01(l / 0.55)));
    const m = smooth(clamp01(l / 0.9));
    const x = lerp(on.x, G.W / 2, m), y = lerp(on.y, G.H / 2, m) - Math.sin(Math.PI * clamp01(l / 0.6)) * G.H * 0.04;
    card.style.transform = `translate(${(x - cw / 2).toFixed(2)}px, ${(y - ch / 2).toFixed(2)}px) perspective(${(cw * s * 5).toFixed(1)}px) rotateX(${tilt.toFixed(2)}deg) scale(${s.toFixed(5)})`;
    // in the sun on the sand it is warm; facing the camera it is the paper of the page
    sun.style.opacity = (1 - smooth(clamp01(l / 0.6))).toFixed(3);
    // lifted, it casts a soft shadow that falls away with the beach
    const up = Math.sin(Math.PI * clamp01(l / 0.8));
    card.style.boxShadow = up > 0.01 ? `0 ${(18 / s).toFixed(1)}px ${(44 / s).toFixed(1)}px rgba(30, 34, 24, ${(0.32 * up).toFixed(3)})` : 'none';
    // its shadow on the sand, where it lay
    const w0 = F.card.w * c.dw * S, h0 = F.card.h * c.dh * S;
    Object.assign(cast.style, {
      width: `${w0}px`, height: `${h0}px`,
      transform: `translate(${(on.x - w0 / 2 + w0 * 0.03).toFixed(2)}px, ${(on.y - h0 / 2 + h0 * 0.12).toFixed(2)}px)`,
      opacity: (1 - smooth(clamp01(l / 0.3))).toFixed(3),
    });
    // the crew's hands: gloved, they hold the card by its two lower corners and lift it.
    // They come up from below the frame and meet it (on a phone, once it has risen far
    // enough for their sleeves to reach the frame's edge), carry it up, and let it go just
    // before its paper is the page.
    if (l > 0.001 && l < 0.999) {
      const a = (tilt * Math.PI) / 180, P = cw * s * 5, hb = (ch * s) / 2;
      const k = P / (P - hb * Math.sin(a)); // the near edge, tipped towards the camera
      const by = y + hb * Math.cos(a) * k, bw = cw * s * k;
      const u = bw / HANDS.cw;
      const top = by - HANDS.y * u, tall = HANDS.h * u;
      const reach = (1 - smooth(clamp01(l / 0.14))) * tall;
      const go = smooth(clamp01((l - 0.8) / 0.17));
      const dy = Math.max(reach, G.H - (top + tall), 0) + go * G.H * 0.45;
      hands.style.transform = `translate(${(x - bw / 2 - HANDS.x * u).toFixed(2)}px, ${(top + dy).toFixed(2)}px) scale(${u.toFixed(5)})`;
      hands.style.opacity = (smooth(clamp01(l / 0.06)) * (1 - go)).toFixed(3);
      blur(hands, go * 6);
    } else hands.style.opacity = '0';
    // risen all the way: the card is the page, pixel for pixel; hand over to it
    card.style.visibility = l >= 0.999 ? 'hidden' : 'visible';
  }

  measure();
  // turning the phone swaps the frames: measure again once the new one is in
  matchMedia('(max-aspect-ratio: 1/1)').addEventListener('change', () => {
    $('.op__palms img').decode?.().catch(() => {}).finally(() => (scrub ? ScrollTrigger.refresh() : measure()));
  });
  if (!scrub) { addEventListener('resize', measure); return; }
  ScrollTrigger.addEventListener('refreshInit', measure);

  const UP = 0.84; // the card is the page
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    onUpdate: render,
    scrollTrigger: {
      trigger: '.intro', start: 'top top', end: 'bottom bottom', scrub: 1, invalidateOnRefresh: true,
      onUpdate: (t) => BAR.classList.toggle('bar--film', t.progress < UP - 0.06),
    },
  });
  tl.to('.film__title', { opacity: 0, y: -24, filter: 'blur(6px)', duration: 0.07 }, 0.01)
    .to('.film__cue', { opacity: 0, duration: 0.04 }, 0)
    .to(st, { walk: 1, duration: 0.36 }, 0)
    .to('.op__shade', { opacity: 0, duration: 0.16 }, 0.05)
    .to(st, { push: 1, duration: 0.24 }, 0.3)
    .to(st, { lift: 1, duration: UP - 0.5 }, 0.5)
    .set('.op__paper', { opacity: 1 }, UP)
    .set(lead, { opacity: 1 }, UP)
    .fromTo(rest, { opacity: 0, y: 24, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.07, stagger: 0.015, ease: REEL }, UP + 0.01)
    // once the card is the page, it is dressed: its frame, and the flowers gathered at its corners
    .fromTo('.title__dress', { opacity: 0 }, { opacity: 1, duration: 0.1, ease: 'none' }, UP + 0.03);
  tl.set({}, {}, 1);
  render();
}

// a link to a scene: glide there, then hand the keyboard to that scene and keep the address
function goTo(hash, instant = false) {
  const el = hash === '#top' ? $('#top') : $(hash);
  if (!el) return;
  const lenis = window.REEL?.lenis;
  const land = () => {
    const t = el.matches('section, footer, li') ? el : el.closest('section') || el;
    if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
    t.focus({ preventScroll: true });
    history.replaceState(null, '', hash === '#top' ? location.pathname + location.search : hash);
  };
  // a strip opens its call sheet when it is linked to
  if (el.matches('.strip')) $('details', el).open = true;
  if (lenis) lenis.scrollTo(hash === '#top' ? 0 : el, { immediate: instant, duration: 1.8, offset: hash === '#top' ? 0 : -72, easing: (t) => 1 - Math.pow(1 - t, 3), onComplete: land });
  else { el.scrollIntoView({ block: 'start' }); land(); }
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.getAttribute('href') === '#') return;
  e.preventDefault();
  goTo(a.getAttribute('href'));
});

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
  // its own children, so this fade-in never fights the scroll fading the cue out
  gsap.from('.film__cue > *', { opacity: 0, duration: 1.2, delay: 1.2 });
  opening();

  $$('[data-up]').forEach((el) => rise(el.dataset.up === 'self' ? [el] : [...el.children], el));
  headings(REEL);
  guide(`${BASE}img/take/hummingbird.webp`);

  // the set dressing: each layer on a scene's edge drifts against it at its own depth
  $$('[data-drift]').forEach((el) => {
    const d = +el.dataset.drift;
    gsap.fromTo(el, { y: d }, { y: -d, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  // the seams: the palm's shade drifts slower than the page (far away), the sprig faster (close by)
  $$('[data-par]').forEach((el) => {
    const k = +el.dataset.par, s = el.closest('.seam, .tear'), h = () => Math.max(s.offsetHeight, 260);
    gsap.fromTo(el, { y: () => k * h() }, { y: () => -k * h(), ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
  });

  // photographs settle: they arrive a touch close and soft, and ease back as you reach them
  $$('[data-ph]').forEach((el) => {
    const img = $('img', el);
    gsap.fromTo(img, { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom 40%', scrub: 1.2 } });
    gsap.from(el, { opacity: 0, filter: 'blur(8px)', duration: 1.4, ease: REEL, clearProps: 'filter', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  // the sea and the palms: the camera drifts slowly as they pass
  $$('[data-pan]').forEach((el) => {
    gsap.fromTo($('img', el), { yPercent: -6, scale: 1.14 }, { yPercent: 6, scale: 1.04, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 1.2 } });
  });
  // the long table: the frame closes down to cinemascope as it comes into view
  $$('[data-pano]').forEach((el) => {
    gsap.fromTo(el, { '--bars': '0%' }, { '--bars': '13%', ease: 'none', scrollTrigger: { trigger: el, start: 'top 90%', end: 'center 50%', scrub: 1.2 } });
    gsap.fromTo($('img', el), { scale: 1.16 }, { scale: 1.02, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 1.2 } });
  });
  // the watercolours bloom onto the paper: from a soft wet edge to sharp
  $$('[data-wc]').forEach((el) => {
    if (el.classList.contains('wc--hummingbird')) return;
    gsap.from(el, { opacity: 0, scale: 0.94, filter: 'blur(10px)', duration: 1.8, ease: REEL, clearProps: 'filter', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  // the grease pencil: the editor's loop is drawn round the chosen take
  const loop = $('.contact__loop path');
  if (loop) {
    const L = loop.getTotalLength();
    gsap.fromTo(loop, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.6, ease: REEL, scrollTrigger: { trigger: '.contact', start: 'top 62%' } });
  }
  // the strips are pinned to the board one after another
  $$('.board').forEach((b) => gsap.from($$('.strip', b), { opacity: 0, y: 24, filter: 'blur(6px)', duration: 1.1, ease: REEL, stagger: 0.07, clearProps: 'filter', scrollTrigger: { trigger: b, start: 'top 80%' } }));

  // the credits crawl up the night, slowly, while the screen holds still
  gsap.fromTo('.credits__roll', { y: () => innerHeight * 0.42 }, {
    y: () => -($('.credits__roll').offsetHeight - innerHeight * 0.92), ease: 'none',
    scrollTrigger: { trigger: '.credits', start: 'top top', end: 'bottom bottom', scrub: 1.2, invalidateOnRefresh: true },
  });
}

// on the wedding days: mark what is rolling now on the board (Goa time)
(function markNow() {
  const now = new Date(Date.now() + (330 + new Date().getTimezoneOffset()) * 60000); // IST, whatever the guest's zone
  const iso = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
  const day = $(`.board[data-iso="${iso}"]`);
  if (!day) return;
  const cur = now.getHours() * 60 + now.getMinutes();
  const timed = $$('[data-t]', day).filter((el) => el.dataset.t && mins(el.dataset.t) <= cur).pop();
  if (timed) { timed.classList.add('is-now'); $('.now', timed).hidden = false; }
})();

// the bar: over the film it is clear; on paper it is Shell; over the night scenes, night
const night = () => $$('.scn--night, .credits');
night().forEach((el) => ScrollTrigger.create({ trigger: el, start: 'top 64px', end: 'bottom 64px', toggleClass: { targets: '#bar', className: 'bar--night' } }));
// the nav marks the scene you are in
NAV.forEach(([id]) => {
  const a = $(`.bar__nav a[href="#${id}"]`);
  ScrollTrigger.create({ trigger: `#${id}`, start: 'top 50%', end: 'bottom 50%', toggleClass: { targets: a, className: 'is-on' }, onToggle: (t) => (t.isActive ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')) });
});

initRsvp($('#rsvp-form'), {
  max: W.rsvp.maxGuests,
  calendar: ics(W.days.flatMap((d) => d.items.filter((it) => it.event && it.time).map((it) => ({ ...it, ...EV[it.event], iso: d.iso, time: it.time, until: it.until })))),
  days: W.rsvp.days,
  onSealed: () => { creditState(); ScrollTrigger.refresh(); },
});

document.fonts.ready.then(() => {
  document.documentElement.classList.add('lit');
  if (!STILL) motion();
  else {
    // still: the film is a plain first frame; the bar turns to ink once it has passed
    opening(false);
    const op = $('.op');
    const set = () => BAR.classList.toggle('bar--film', op.getBoundingClientRect().bottom > 64);
    addEventListener('scroll', set, { passive: true });
    set();
  }
  ScrollTrigger.refresh();
  // a link straight to a scene (from WhatsApp, say) lands on it once the page is laid out
  if (location.hash.length > 1) requestAnimationFrame(() => goTo(location.hash, true));
  window.REEL = Object.assign(window.REEL || {}, { ready: true });
});
// the loader leaves once the type is in and the film's first frame is ready
finishLoader(Promise.all([document.fonts.ready, $('.op__palms img')?.decode?.().catch(() => {})]));
