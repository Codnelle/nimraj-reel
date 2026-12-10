// The reply card: validate, save, then show what was sent. Each reply is written as a
// row of the guest Google Sheet (VITE_RSVP_SHEET_URL: the Apps Script web app in
// scripts/rsvp-sheet.gs), with the guests' ID proofs saved to a private folder in the
// sheet owner's Google Drive, and, if it is set up, to Supabase (public.rsvps) as well.
// With neither, the card runs in preview mode: it validates and seals, but nothing
// is saved (and the card says so). The guest's own copy of the reply (never their IDs)
// is kept on their phone, so the card and the credits remember it on the next visit.

// the web app's address is public by nature (it is in the page's code): all it can do is add a reply,
// so the live one is written here; VITE_RSVP_SHEET_URL, if set, takes its place (a test sheet)
const SHEET = import.meta.env.VITE_RSVP_SHEET_URL || 'https://script.google.com/macros/s/AKfycbxIzrOZ09LSrp8uPBnhu6id9wRsaLqGQ4nOCRxhd7SIEIX0sqq3L8mnBDJ6rBlJ1P_j/exec';
const URL_ = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const SUPA = !!(URL_ && KEY);
export const PREVIEW = !SHEET && !SUPA;
const STORE = 'reel-reply';
const MAX_PDF = 4 * 1024 * 1024; // a PDF is sent as it is: 4 MB at most
const MAX_IDS = 12;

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

const readAs = (file) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
// a photo of an ID, made small enough to send: 1800 px on its long side, as a JPEG
async function packId(file) {
  if (file.type === 'application/pdf') {
    return { name: file.name, type: file.type, data: (await readAs(file)).split(',')[1] };
  }
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const k = Math.min(1, 1800 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return { name: file.name.replace(/\.[^.]+$/, '') + '.jpg', type: 'image/jpeg', data: c.toDataURL('image/jpeg', 0.82).split(',')[1] };
  } finally { URL.revokeObjectURL(url); }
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

  // the guests, a line each: "+" adds a line, "×" takes one away (never the first)
  const list = $('.names'), addGuest = $('[data-add-guest]');
  const guestInputs = () => [...list.querySelectorAll('input')];
  const renumber = () => {
    guestInputs().forEach((i, n) => i.setAttribute('aria-label', n ? `Guest ${n + 1}, name` : 'Guest 1, your name'));
    addGuest.hidden = guestInputs().length >= max;
  };
  function addLine(value = '', focus = true) {
    const li = document.createElement('li');
    const i = document.createElement('input');
    Object.assign(i, { name: 'guest', maxLength: 120, autocomplete: 'off', placeholder: 'Guest’s name', value });
    const rm = document.createElement('button');
    Object.assign(rm, { type: 'button', className: 'rm', textContent: '×' });
    rm.addEventListener('click', () => { li.remove(); renumber(); addGuest.focus(); });
    li.append(i, rm);
    list.append(li);
    renumber();
    rm.setAttribute('aria-label', `Remove ${i.getAttribute('aria-label').split(',')[0].toLowerCase()}`);
    if (focus) i.focus();
  }
  addGuest.addEventListener('click', () => addLine());

  // their IDs: each pick adds to the list; "×" takes one away
  const ids = [], idList = $('.ids'), picker = f.ids;
  function drawIds() {
    idList.replaceChildren(...ids.map((file, n) => {
      const li = document.createElement('li');
      const s = document.createElement('span'); s.textContent = file.name;
      const kb = document.createElement('small'); kb.textContent = file.size > 1e6 ? `${(file.size / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1e3))} KB`;
      const rm = document.createElement('button');
      Object.assign(rm, { type: 'button', className: 'rm', textContent: '×' });
      rm.setAttribute('aria-label', `Remove ${file.name}`);
      rm.addEventListener('click', () => { ids.splice(n, 1); drawIds(); picker.focus(); });
      li.append(s, kb, rm);
      return li;
    }));
  }
  picker.addEventListener('change', () => {
    const bad = [];
    [...picker.files].forEach((file) => {
      if (!/^image\/|^application\/pdf$/.test(file.type)) bad.push(`${file.name} isn’t a photo or a PDF.`);
      else if (file.type === 'application/pdf' && file.size > MAX_PDF) bad.push(`${file.name} is over 4 MB; a photo of it works too.`);
      else if (ids.length < MAX_IDS) ids.push(file);
    });
    picker.value = '';
    drawIds();
    if (bad.length) mark('ids', bad.join(' '));
  });

  // an error sits under its own question, and the question is marked
  const slot = { name: 'name', coming: 'coming', day1: 'days', day2: 'days', ids: 'ids', food: 'food', note: 'note' };
  const lineOf = (el) => el.closest('.ln');
  function mark(field, msg) {
    const key = slot[field];
    const p = form.querySelector(`#err-${key}`);
    p.textContent = msg;
    const ln = lineOf(p);
    ln.classList.add('is-bad');
    ln.querySelectorAll('input, textarea').forEach((i) => { i.setAttribute('aria-invalid', 'true'); });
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
    const names = guestInputs().map((i) => i.value.trim()).filter(Boolean), note = f.note.value.trim();
    if (!guestInputs()[0].value.trim()) bad.push(['name', 'Please add your name.']);
    else if (names.some((n) => n.length > 120)) bad.push(['name', 'A name is a little long: 120 characters at most, please.']);
    if (!coming()) bad.push(['coming', 'Please tell us whether you can come.']);
    if (coming() === 'yes') {
      if (!f.day1.checked && !f.day2.checked) bad.push(['day1', 'Please choose the day or days you’ll be with us.']);
      if (ids.length < names.length) bad.push(['ids', ids.length ? `Please attach an ID for each guest: ${names.length} names, ${ids.length} ${ids.length === 1 ? 'ID' : 'IDs'} so far.` : 'Please attach an ID for each guest.']);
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
    return { name: names[0], names, coming: isYes, guests: isYes ? names.length : 0, day1: isYes && f.day1.checked, day2: isYes && f.day2.checked, food: isYes ? f.food.value : '', note: note || null, idCount: isYes ? ids.length : 0 };
  }

  function seal(r) {
    const picked = days.filter((d) => r[d.key]).map((d) => d.label);
    const names = r.names && r.names.length ? r.names : [r.name];
    $('.reply__name').textContent = r.name.split(' ')[0];
    const rows = r.coming
      ? [['Joining', picked.join(' & ')], ['Guests', names.join(', ')], ['IDs', `${r.idCount || 0} attached`], ['Food', r.food[0].toUpperCase() + r.food.slice(1)]]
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
  // (the IDs are not kept on the phone, so they are attached again)
  $('.reply__again').addEventListener('click', () => {
    done.hidden = true; body.hidden = false; form.classList.remove('is-sealed');
    btn.disabled = false; btnText.textContent = 'Send my new reply';
    guestInputs()[0].focus();
  });

  // a guest who has replied before sees their reply, ready to change
  const prev = savedReply();
  if (prev) {
    const names = prev.names && prev.names.length ? prev.names : [prev.name || ''];
    guestInputs()[0].value = names[0] || '';
    names.slice(1).forEach((n) => addLine(n, false));
    form.querySelector(`[name=coming][value=${prev.coming ? 'yes' : 'no'}]`).checked = true;
    if (prev.coming) {
      f.day1.checked = !!prev.day1; f.day2.checked = !!prev.day2;
      const food = form.querySelector(`[name=food][value="${prev.food}"]`); if (food) food.checked = true;
    }
    f.note.value = prev.note || '';
    showYes();
    seal(prev);
  }
  renumber();

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (btn.disabled) return;
    const r = validate();
    if (!r) return;
    btn.disabled = true;
    btnText.textContent = r.idCount ? 'Sending, with the IDs…' : 'Sending…';
    try {
      if (!PREVIEW) {
        const packed = SHEET && r.coming ? await Promise.all(ids.map(packId)) : [];
        await Promise.all([
          SHEET && toSheet({ ...r, ids: packed }),
          SUPA && (async () => {
            const row = { name: r.name, guests: r.guests, day1: r.day1, day2: r.day2, food: r.food, note: r.note };
            const { error } = await (await db()).from('rsvps').insert(row);
            if (error) throw error;
          })(),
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
