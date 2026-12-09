// The reply card: validate, save, then show what was sent. Each reply is written as a
// row of the guest Google Sheet (VITE_RSVP_SHEET_URL: the Apps Script web app in
// scripts/rsvp-sheet.gs) and, if it is set up, to Supabase (public.rsvps) as well.
// With neither, the card runs in preview mode: it validates and seals, but nothing
// is saved (and the card says so). The guest's own copy of the reply is kept on
// their phone, so the card and the credits remember it on the next visit.

const SHEET = import.meta.env.VITE_RSVP_SHEET_URL;
const URL_ = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const SUPA = !!(URL_ && KEY);
export const PREVIEW = !SHEET && !SUPA;
const STORE = 'reel-reply';

// a plain-text POST, so the browser sends it without a CORS preflight; Apps Script
// answers with JSON after a redirect, which fetch follows
async function toSheet(row) {
  const res = await fetch(SHEET, { method: 'POST', body: JSON.stringify(row), redirect: 'follow' });
  const out = await res.json().catch(() => ({}));
  if (!res.ok || !out.ok) throw new Error(`sheet: ${out.error || res.status}`);
}

let client;
async function db() {
  if (!client) {
    const { createClient } = await import('@supabase/supabase-js');
    client = createClient(URL_, KEY, { auth: { persistSession: false } });
  }
  return client;
}

export function savedReply() {
  try { return JSON.parse(localStorage.getItem(STORE)); } catch { return null; }
}

export function initRsvp(form, { max = 10, calendar = '#', days = [], onSealed = () => {} } = {}) {
  const $ = (s) => form.querySelector(s);
  const f = form.elements;
  const summary = $('.reply__err'), btn = $('button[type=submit]'), btnText = $('button[type=submit] span');
  const body = $('.reply__body'), done = $('.reply__done'), yes = $('.reply__yes');
  const label = btnText.textContent;
  if (PREVIEW) $('.reply__preview').hidden = false;
  $('.reply__cal').href = calendar;

  // the rest of the card only matters to a guest who is coming
  const coming = () => f.coming.value;
  const showYes = () => { yes.hidden = coming() !== 'yes'; };
  form.addEventListener('change', (e) => { if (e.target.name === 'coming') showYes(); clear(e.target); });
  form.addEventListener('input', (e) => clear(e.target));

  // the guest count: a stepper, so it can only ever hold a sensible number
  const g = f.guests;
  form.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
    const n = Math.min(max, Math.max(1, (parseInt(g.value, 10) || 1) + +b.dataset.step));
    g.value = n; clear(g);
  }));

  // an error sits under its own question, and the question is marked
  const slot = { name: 'name', coming: 'coming', day1: 'days', day2: 'days', guests: 'guests', food: 'food', note: 'note' };
  const lineOf = (el) => el.closest('.ln');
  function mark(field, msg) {
    const key = slot[field];
    const p = form.querySelector(`#err-${key}`);
    p.textContent = msg;
    const ln = lineOf(p);
    ln.classList.add('is-bad');
    ln.querySelectorAll('input, textarea').forEach((i) => { i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', `err-${key}`); });
  }
  function clear(el) {
    const ln = el && el.closest && lineOf(el);
    if (!ln || !ln.classList.contains('is-bad')) return;
    ln.classList.remove('is-bad');
    ln.querySelector('.ln__err').textContent = '';
    ln.querySelectorAll('[aria-invalid]').forEach((i) => i.removeAttribute('aria-invalid'));
    if (!form.querySelector('.is-bad')) summary.textContent = '';
  }

  function validate() {
    form.querySelectorAll('.is-bad').forEach((ln) => clear(ln.querySelector('input, textarea')));
    const bad = [];
    const name = f.name.value.trim(), note = f.note.value.trim();
    if (!name) bad.push(['name', 'Please add your name.']);
    else if (name.length > 120) bad.push(['name', 'That name is a little long: 120 characters at most, please.']);
    if (!coming()) bad.push(['coming', 'Please tell us whether you can come.']);
    if (coming() === 'yes') {
      if (!f.day1.checked && !f.day2.checked) bad.push(['day1', 'Please choose the day or days you’ll be with us.']);
      const n = parseInt(g.value, 10);
      if (!(n >= 1 && n <= max)) bad.push(['guests', `Please enter how many of you are coming, from 1 to ${max}.`]);
      if (!f.food.value) bad.push(['food', 'Please choose a food preference.']);
    }
    if (note.length > 1000) bad.push(['note', 'The note can be up to 1000 characters.']);
    bad.forEach(([k, m]) => mark(k, m));
    if (bad.length) {
      summary.textContent = bad.length === 1 ? 'One thing to fix before this can be sent.' : `${bad.length} things to fix before this can be sent.`;
      const first = form.querySelector('.is-bad input, .is-bad textarea');
      first?.focus();
      return null;
    }
    const isYes = coming() === 'yes';
    return { name, coming: isYes, guests: isYes ? parseInt(g.value, 10) : 0, day1: isYes && f.day1.checked, day2: isYes && f.day2.checked, food: isYes ? f.food.value : '', note: note || null };
  }

  function seal(r) {
    const picked = days.filter((d) => r[d.key]).map((d) => d.label);
    $('.reply__name').textContent = r.name.split(' ')[0];
    const rows = r.coming
      ? [['Joining', picked.join(' & ')], ['Guests', `${r.guests} ${r.guests === 1 ? 'person' : 'people'}`], ['Food', r.food[0].toUpperCase() + r.food.slice(1)]]
      : [['Reply', 'Can’t make it']];
    if (r.note) rows.push(['Note', r.note]);
    const recap = $('.reply__recap');
    recap.replaceChildren(...rows.map(([k, v]) => { const d = document.createElement('div'); const dt = document.createElement('dt'); const dd = document.createElement('dd'); dt.textContent = k; dd.textContent = v; d.append(dt, dd); return d; }));
    $('.reply__sub').textContent = r.coming ? 'See you on set. Your call sheets are above whenever you need them.' : 'We’ll miss you, and we’ll raise a glass to you by the sea.';
    $('.reply__cal').hidden = !r.coming;
    body.hidden = true;
    done.hidden = false;
    form.classList.add('is-sealed');
    try { localStorage.setItem(STORE, JSON.stringify({ ...r, days: picked.join(' & ') })); } catch { /* private mode */ }
  }

  // change my reply: the card opens again, filled in, and the next send replaces it
  $('.reply__again').addEventListener('click', () => {
    done.hidden = true; body.hidden = false; form.classList.remove('is-sealed');
    btn.disabled = false; btnText.textContent = 'Send my new reply';
    f.name.focus();
  });

  // a guest who has replied before sees their reply, ready to change
  const prev = savedReply();
  if (prev) {
    f.name.value = prev.name || '';
    form.querySelector(`[name=coming][value=${prev.coming ? 'yes' : 'no'}]`).checked = true;
    if (prev.coming) {
      f.day1.checked = !!prev.day1; f.day2.checked = !!prev.day2; g.value = prev.guests || 1;
      const food = form.querySelector(`[name=food][value="${prev.food}"]`); if (food) food.checked = true;
    }
    f.note.value = prev.note || '';
    showYes();
    seal(prev);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (btn.disabled) return;
    const r = validate();
    if (!r) return;
    btn.disabled = true;
    btnText.textContent = 'Sending…';
    try {
      if (!PREVIEW) {
        await Promise.all([
          SHEET && toSheet(r),
          SUPA && (async () => { const { coming: c, ...row } = r; const { error } = await (await db()).from('rsvps').insert(c ? row : { ...row, guests: 0 }); if (error) throw error; })(),
        ]);
      } else {
        await new Promise((res) => setTimeout(res, 400));
      }
    } catch (x) {
      console.error(x);
      btn.disabled = false;
      btnText.textContent = label;
      summary.textContent = 'That didn’t go through. Please check your connection and try again; nothing you typed is lost.';
      return;
    }
    btnText.textContent = label;
    btn.disabled = false;
    seal(r);
    done.focus({ preventScroll: true });
    onSealed();
  });
}
