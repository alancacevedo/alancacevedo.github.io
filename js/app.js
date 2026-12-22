{
/* =====================================================================
   SETTINGS — the text of the site. Edit here, save, push.
   ===================================================================== */
const SITE = {
  name: 'Alan Acevedo',
  // the contact form sends to your email through FormSubmit; this code stands in for your address,
  // so your email and number never appear on the site
  formKey: '4133bf8b773b8eb6a052929816fec45d',
  // visits are counted by GoatCounter; see them at https://<code>.goatcounter.com
  counter: '',        // GoatCounter code, e.g. 'aaaeeo'
  arena: 'https://www.are.na/a-acevedo',
  about: [
    // the approved bio goes here, one paragraph per line
    'Alan Acevedo works in New York as a designer.'
  ],
  request: ''   // an optional gray line under the bio
};
const PROJECTS = [
  {title: 'Photographs', kind: 'Zine', date: 'December 2026', text: 'A selection of photographs, printed.'},
  {title: 'Dreams', kind: 'Zine', date: 'December 2026', text: "A selection of this year's dreams, written down."}
];
// the rooms, listed down the left edge: the workroom, the reading room, the darkroom, then who and how to reach
const NAV = [['workroom', 'Workroom'], ['library', 'Reading Room'], ['darkroom', 'Darkroom'], ['about', 'About']];
/* THE DARKROOM holds film photographs, one frame at a time. Add a frame like this:
   {file: 'darkroom/001.jpg', no: '001', date: 'March 2026', caption: ''}  (put the image in a folder named darkroom) */
const FRAMES = [
  {file: 'darkroom/261222_skyscraper.jpg', no: '001', date: 'Fall 2022', caption: 'Skyscraper'},
  {file: 'darkroom/261222_light-rail.jpg', no: '002', date: 'Fall 2022', caption: 'Light rail'},
  {file: 'darkroom/261222_postcard.jpg', no: '003', date: 'Fall 2022', caption: 'Postcard'},
  {file: 'darkroom/261222_covered-in-rain.jpg', no: '004', date: 'Fall 2022', caption: 'Covered in rain'},
  {file: 'darkroom/261222_pond.jpg', no: '005', date: 'Fall 2022', caption: 'Pond'},
  {file: 'darkroom/261222_roll-3.jpg', no: '006', date: 'Fall 2022', caption: 'Untitled'}
];

/* THE READING ROOM is built from library.csv. It holds texts and what the texts studied
   (books, essays, buildings, films, periodicals, projects) and is entered by concept only. */
const INTRO = '';   // an optional line at the top of the Reading Room; leave empty for none
// entries of these types stay in library.csv but are not shown (people, not texts or works)
const HIDE_TYPES = ['practice', 'artist'];
/* IMAGES: a reference image for an entry, by its number. Put the file in images/ and add a line:
   '0.218': {file: 'images/261222_0.218.jpg', credit: 'ArchEyes'}   (credit is who made or published the image)
   An entry with an image or a link can be opened: it reads black in the catalogue; the rest stay gray. */
const IMAGES = {
  '0.066': {file: 'images/261222_0.066.jpg'},
  '0.067': {file: 'images/261222_0.067.jpg'},
  '0.068': {file: 'images/261222_0.068.jpg'},
  '0.195': {file: 'images/261222_0.195.jpg'},
  '0.197': {file: 'images/261222_0.197.jpg'},
  '0.203': {file: 'images/261222_0.203.jpg'},
  '0.216': {file: 'images/261222_0.216.jpg', credit: 'Ottavio Bertotti Scamozzi, section, 1776'},
  '0.217': {file: 'images/261222_0.217.jpg'},
  '0.218': {file: 'images/261222_0.218.jpg', credit: 'ArchEyes'},
  '0.219': {file: 'images/261222_0.219.jpg'},
  '0.220': {file: 'images/261222_0.220.jpg'},
  '0.221': {file: 'images/261222_0.221.jpg', credit: 'Metalocus'},
  '0.222': {file: 'images/261222_0.222.jpg'},
  '0.225': {file: 'images/261222_0.225.jpg', credit: 'Brandlhuber+ Emde, Schneider'},
  '0.227': {file: 'images/261222_0.227.jpg'},
  '0.228': {file: 'images/261222_0.228.jpg', credit: 'Wikimedia Commons'},
  '0.230': {file: 'images/261222_0.230.jpg', credit: 'Wikimedia Commons'},
  '0.232': {file: 'images/261222_0.232.jpg'},
  '0.233': {file: 'images/261222_0.233.jpg'},
  '0.254': {file: 'images/261222_0.254.jpg'},
  '0.293': {file: 'images/261222_0.293.jpg'}
};
const openable = e => !!(e.link || IMAGES[e.no]);
// terms that are not concepts. Places are left out; forms of writing are shown with the type instead.
const PLACES = ['america', 'japan', 'mexico', 'brazil'];
const FORMS = ['monograph', 'magazine', 'manifesto', 'conversation', 'exhibition'];
const STATUS = ['borrowed'];

/* =====================================================================
   ROUTING
   own domain:  /library  /library/terms/water  /0.005
   preview:     #library  #library-terms-water  #0-005
   ===================================================================== */
const PATH = document.documentElement.dataset.routing === 'path';
const app = document.getElementById('app');
const href = r => PATH ? '/' + r : '#' + (r ? r.replace(/[./]/g, '-') : 'home');
function current() {
  if (PATH) return decodeURIComponent(location.pathname.replace(/^\/+|\/+$/g, ''));
  const h = decodeURIComponent(location.hash.slice(1));
  if (h === 'home') return '';
  if (/^\d-\d{3}$/.test(h)) return h.replace('-', '.');
  if (h.startsWith('library-terms-')) return 'library/terms/' + h.slice(14);
  if (h.startsWith('library-')) return 'library';
  return h;
}
/* Going back returns you to where you were: the same scroll, the same search.
   A link inside the site opens its page at the top; the browser's back and forward restore. */
history.scrollRestoration = 'manual';
const MEMO = {}; let shown = '', fresh = false, steps = 0;
const where = () => PATH ? location.pathname : (location.hash || '#home');
addEventListener('scroll', () => { if (shown) MEMO[shown] = {...MEMO[shown], y: scrollY}; }, {passive: true});
document.addEventListener('click', e => {
  const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey || a.target === '_blank') return;
  if (a.hasAttribute('data-back')) { e.preventDefault(); if (steps > 0) history.back(); else { fresh = true; steps++; PATH ? (history.pushState(null, '', '/library'), render()) : (location.hash = 'library'); } return; }
  const h = a.getAttribute('href') || '';
  if (PATH) { if (!h.startsWith('/') || h.startsWith('//')) return; e.preventDefault(); fresh = true; steps++; history.pushState(null, '', h); render(); }
  else if (h.startsWith('#') && h.length > 1) { fresh = true; steps++; }
});
if (PATH) addEventListener('popstate', () => { steps = Math.max(0, steps - 1); render(); });
else addEventListener('hashchange', () => { if (!fresh) steps = Math.max(0, steps - 1); render(); });

/* =====================================================================
   DATA
   ===================================================================== */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const slug = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const norm = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
function csv(text) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); f = ''; if (row.some(x => x.trim())) rows.push(row); row = []; }
    else f += c;
  }
  if (f || row.length) { row.push(f); if (row.some(x => x.trim())) rows.push(row); }
  const [hd, ...body] = rows;
  return body.map(r => Object.fromEntries(hd.map((k, i) => [k.trim().replace(/^﻿/, ''), (r[i] || '').trim()])));
}
let LIB = null;
function load() {
  if (LIB) return Promise.resolve(LIB);
  return fetch((PATH ? '/' : '') + 'library.csv', {cache: 'no-cache'}).then(r => r.text()).then(t => {
    const items = csv(t).filter(e => e.no && e.title && !HIDE_TYPES.includes((e.type || '').toLowerCase())).map(e => {
      const all = (e.terms ? e.terms.split(',') : []).map(s => s.trim().toLowerCase()).filter(Boolean);
      const type = (e.type || '').toLowerCase();
      return {...e, type,
        concepts: all.filter(x => !PLACES.includes(x) && !FORMS.includes(x) && !STATUS.includes(x) && x !== type),
        forms: all.filter(x => FORMS.includes(x) && x !== type)};
    });
    const by = new Map();                     // concept → entries
    for (const e of items) for (const c of e.concepts) { if (!by.has(c)) by.set(c, []); by.get(c).push(e); }
    const co = new Map([...by.keys()].map(c => [c, new Map()]));   // concept → concept → texts in common
    for (const e of items) for (const a of e.concepts) for (const b of e.concepts) if (a !== b) co.get(a).set(b, (co.get(a).get(b) || 0) + 1);
    const concepts = [...by.keys()].sort((a, b) => a.localeCompare(b));
    return (LIB = {items, by, co, concepts});
  }).catch(() => (LIB = {items: [], by: new Map(), co: new Map(), concepts: []}));
}

/* =====================================================================
   PARTS — one grid for every tab: a left column for the record (gray, stacked),
   a middle column for the matter, a right column for what it touches.
   One size of type. Black bars mark where you are. Small raised numbers count things.
   ===================================================================== */
const counts = () => ({workroom: PROJECTS.length, library: LIB ? LIB.items.length : '', darkroom: FRAMES.length});
// the rooms, stacked down the left edge; no name above them. The doorway (home) is the way out.
const header = active => { const n = counts(); return `<header class="side"><nav aria-label="Rooms">${NAV.map(([r, t]) => `<a href="${href(r)}"${r === active ? ' aria-current="page"' : ''}><span>${t}</span>${n[r] !== undefined && n[r] !== '' ? `<sup>${n[r]}</sup>` : ''}</a>`).join('')}</nav><a class="out" href="${href('')}" aria-label="Back to the door" title="The door"></a></header>`; };
const page = name => { document.body.className = name === 'darkroom' ? 'dark' : name === 'home' ? 'home' : ''; };
const kind = e => [cap(e.type), ...e.forms].filter(Boolean).join(', ');
// a record: the same labelled slots in the same order; an empty slot still shows, as a dash
const record = pairs => `<dl class="record">${pairs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v || '<span class="c">—</span>'}</dd></div>`).join('')}</dl>`;
const sup = no => `<sup class="no">${esc(no)}</sup>`;
/* FOOTNOTES: write [[the note]] inside any text (a note in library.csv, the about text, a project).
   It becomes a small number in the text and the note in the margin, numbered in order. */
function notes(text, list) {
  return esc(text).replace(/\[\[(.+?)\]\]/g, (m, n) => { list.push(n); return `<sup class="fn">${list.length}</sup>`; });
}
const margin = list => list.length ? `<ol class="fns">${list.map((n, i) => `<li><sup class="fn">${i + 1}</sup>${n}</li>`).join('')}</ol>` : '';
const ext = url => `<a class="ext" href="${esc(url)}" target="_blank" rel="noopener">${esc(url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0])} ↗</a>`;
// the catalogue numbers, all of them, down the right edge; the ones in play are black
const rail = () => `<nav class="rail" aria-label="Catalogue numbers">${LIB.items.map(e => `<a href="${href(e.no)}" data-no="${e.no}" title="${esc(e.title)}">${e.no.slice(2)}</a>`).join('')}</nav>`;
function railOn(nos, here) {
  const r = app.querySelector('.rail'); if (!r) return;
  r.classList.toggle('lit', !!nos);
  r.querySelectorAll('a').forEach(a => { a.className = a.dataset.no === here ? 'here' : nos && nos.has(a.dataset.no) ? 'on' : ''; });
  const h = r.querySelector('.here') || r.querySelector('.on'); if (h) r.scrollTop = h.offsetTop - r.clientHeight / 3;
}

/* =====================================================================
   PAGES
   ===================================================================== */
// the reading room: every concept in one paragraph, and the catalogue beneath it.
// Choose a concept and the concepts it shares texts with stay black; the rest fall back.
function pRoom(key) {
  const L = LIB, on = key && L.by.has(key) ? key : '';
  const now = L.items.filter(e => /reading/i.test(e.status || ''));
  page('library');
  app.innerHTML = header('library') + rail() + `<main class="g room">
    <section class="l">
      ${INTRO ? `<p class="gray">${esc(INTRO)}</p>` : ''}
      ${now.length ? `<p class="gray${INTRO ? ' gap' : ''}">Reading now</p><ul>${now.map(e => `<li><a href="${href(e.no)}">${sup(e.no)}${esc(e.title)}</a></li>`).join('')}</ul>` : ''}
      <input class="find gap" type="search" placeholder="Search" aria-label="Search the reading room" autocomplete="off">
      <p class="state gray" aria-live="polite"></p>
    </section>
    <p class="concepts mn" aria-label="Concepts">${L.concepts.map((c, i) =>
      `<a href="${href('library/terms/' + slug(c))}" data-c="${esc(c)}"><span>${esc(c)}</span><sup>${L.by.get(c).length}</sup></a>${i < L.concepts.length - 1 ? '<span class="c">, </span>' : ''}`).join('')}</p>
    <ol class="rows" aria-label="Catalogue"></ol>
  </main>`;
  document.title = (on ? cap(on) + ' — ' : 'Reading Room — ') + SITE.name;
  const P = app.querySelector('.concepts'), rows = app.querySelector('.rows'), state = app.querySelector('.state'), find = app.querySelector('.find');
  const links = [...P.querySelectorAll('a')];
  // light a concept: itself and its neighbours stay, the raised number counts what they share
  // a preview (pointing) only changes colour, so nothing moves under the pointer
  const light = (c, preview) => {
    if (!c) { P.classList.remove('lit'); links.forEach(a => { a.className = ''; a.querySelector('sup').textContent = L.by.get(a.dataset.c).length; }); return; }
    const near = L.co.get(c); P.classList.add('lit');
    links.forEach(a => { const k = a.dataset.c;
      a.className = preview ? (k === on ? 'sel' : k === c || near.has(k) ? 'near' : '') : k === c ? 'sel' : near.has(k) ? 'near' : '';
      if (!preview) a.querySelector('sup').textContent = k === c ? L.by.get(k).length : near.get(k) || ''; });
  };
  const show = () => {
    const q = norm(find.value.trim());
    let es = on ? L.by.get(on) : L.items;
    if (q) es = es.filter(e => norm([e.title, e.author, e.year, e.concepts.join(' ')].join(' ')).includes(q));
    es = es.slice().sort((a, b) => a.no < b.no ? -1 : 1);
    rows.innerHTML = `<li class="rows-h" aria-hidden="true"><span class="g"><span class="l rec"><span>No.</span><span>Year</span><span>Type</span></span><span class="mn">Title, author</span></span></li>` + es.map(e => `<li${openable(e) ? ' class="open"' : ''}><a href="${href(e.no)}" class="g">
        <span class="l rec"><span>${esc(e.no)}</span><span>${esc(e.year)}</span><span>${esc(kind(e))}</span></span>
        <span class="mn"><span class="t">${esc(e.title)}</span>${e.author ? `<span class="gray">, ${esc(e.author)}</span>` : ''}</span></a></li>`).join('')
      || '<li class="g"><span class="m gray">Nothing yet.</span></li>';
    state.innerHTML = (on ? `<span class="hl">${esc(cap(on))}</span> ` : '') + `${es.length} of ${L.items.length}` + (on ? `, <a class="u" href="${href('library')}">all</a>` : '');
    railOn(on || q ? new Set(es.map(e => e.no)) : null);
    if (q && !on) { P.classList.add('lit'); links.forEach(a => a.className = norm(a.dataset.c).includes(q) ? 'near' : ''); }
    else light(on);
  };
  // on a computer, pointing at a concept previews its neighbours and its texts; leaving returns to the choice
  if (matchMedia('(hover:hover)').matches) {
    P.addEventListener('mouseover', ev => { const a = ev.target.closest('a'); if (a) { light(a.dataset.c, true); railOn(new Set(L.by.get(a.dataset.c).map(e => e.no))); } });
    P.addEventListener('mouseleave', show);
  }
  find.value = (MEMO[where()] || {}).q || '';
  find.addEventListener('input', () => { MEMO[where()] = {...MEMO[where()], q: find.value}; show(); });
  show();
}

// one entry: its record stacked on the left, the text in the middle, what it shares on the right
function pEntry(e) {
  const L = LIB;
  const kin = new Map();
  for (const c of e.concepts) for (const o of L.by.get(c) || []) if (o !== e) kin.set(o, [...(kin.get(o) || []), c]);
  const near = [...kin].sort((a, b) => b[1].length - a[1].length || (a[0].no < b[0].no ? -1 : 1)).slice(0, 12);
  // a plain note becomes the entry's first footnote; a note written with [[ ]] keeps its own text and notes
  const fn = []; let body = '', mark = '';
  if (e.note && /\[\[/.test(e.note)) body = notes(e.note, fn);
  else if (e.note) { fn.push(esc(e.note)); mark = '<sup class="fn">1</sup>'; }
  page('library');
  app.innerHTML = header('library') + rail() + `<main class="g entry">
    <section class="l">
      <p class="back"><a href="#" data-back>Back</a></p>
      ${record([['No.', esc(e.no)], ['Type', esc(kind(e))], ['Year', esc(e.year)], ['Borrowed', esc(e.borrowed)], ['Read', e.link ? ext(e.link) : '']])}
    </section>
    <section class="m">
      ${IMAGES[e.no] ? `<figure class="ref"><img src="${(PATH ? '/' : '') + esc(IMAGES[e.no].file)}" alt="${esc(e.title)}" loading="lazy" onerror="this.parentNode.remove()"><figcaption class="gray">Image: ${esc(IMAGES[e.no].credit || e.author || 'research archive')}</figcaption></figure>` : ''}
      <h1><span class="hl">${esc(e.title)}</span>${mark}</h1>
      ${e.author ? `<p class="gray">${esc(e.author)}</p>` : ''}
      ${body ? `<p class="note gap">${body}</p>` : ''}
      <p class="gap">${e.concepts.map(c => `<a href="${href('library/terms/' + slug(c))}">${esc(c)}<sup>${L.by.get(c).length}</sup></a>`).join('<span class="c">, </span>')}</p>
    </section>
    <section class="n">${margin(fn)}${near.length ? `<p class="gray${fn.length ? ' gap' : ''}">Shares concepts with</p><ol class="kin">${near.map(([o, cs]) =>
      `<li${openable(o) ? ' class="open"' : ''}><a href="${href(o.no)}">${sup(o.no)}${esc(o.title)}</a><span class="gray">, ${esc(cs.join(', '))}</span></li>`).join('')}</ol>` : ''}</section>
  </main>`;
  document.title = e.title + ' — ' + SITE.name;
  railOn(new Set(near.map(([o]) => o.no)), e.no);
}

// the darkroom: film photographs on black, one frame at a time
function pDark() {
  page('darkroom');
  let i = DOOR ?? 0; DOOR = null;
  const frame = () => { const f = FRAMES[i]; return `<figure class="frame"><img src="${esc(f.file)}" alt="${esc(f.caption || '')}"></figure>
    <p class="gray">${sup(f.no)}${esc(f.date || '')}${f.caption ? ', ' + esc(f.caption) : ''}</p>
    <p class="gray">${i + 1} of ${FRAMES.length}, <a class="u" href="#" data-step="-1">previous</a>, <a class="u" href="#" data-step="1">next</a></p>`; };
  app.innerHTML = header('darkroom') + `<main class="g">
    <section class="l gray"><p>Film photographs, developed here one frame at a time.</p></section>
    <section class="mn dk">${FRAMES.length ? frame() : '<p class="gray">Nothing developed yet.</p>'}</section>
  </main>`;
  document.title = 'Darkroom — ' + SITE.name;
  const dk = app.querySelector('.dk');
  dk.addEventListener('click', ev => { const a = ev.target.closest('[data-step]'); if (!a) return; ev.preventDefault();
    i = (i + +a.dataset.step + FRAMES.length) % FRAMES.length; dk.innerHTML = frame(); });
}

/* THE ENTRANCE: a doorway on the white page and, through it, a sliver of one Darkroom frame,
   a different one each visit. Stepping through opens that frame in the Darkroom. */
let DOOR = null;
function pHome() {
  page('home');
  const i = Math.floor(Math.random() * FRAMES.length), f = FRAMES[i];
  app.innerHTML = `<main class="home"><a class="door" href="${href('darkroom')}" aria-label="Enter">${f ? `<img src="${(PATH ? '/' : '') + esc(f.file)}" alt="">` : ''}</a></main>`;
  app.querySelector('.door').addEventListener('click', () => { DOOR = i; });
  document.title = SITE.name;
}
// about holds the bio; Contact beneath it opens a small form in place
function pAbout() {
  page('about');
  const fn = [];
  app.innerHTML = header('about') + `<main class="g">
    <section class="m"><p class="h">About</p>${SITE.about.map(p => `<p>${notes(p, fn)}</p>`).join('')}${SITE.request ? `<p class="gray gap">${esc(SITE.request)}</p>` : ''}${fn.length ? `<div class="gap">${margin(fn)}</div>` : ''}
    <p class="gap reach"><button type="button" class="open" aria-expanded="false">Contact</button><span class="c">, </span><a class="u" href="${esc(SITE.arena)}" target="_blank" rel="noopener">Are.na</a></p>
    <form class="write" novalidate hidden>
      <label>Name<input name="name" autocomplete="name" required></label>
      <label>Email, to reply<input name="email" type="email" autocomplete="email" required></label>
      <label>Message<textarea name="message" rows="4" required></textarea></label>
      <input type="checkbox" name="botcheck" class="trap" tabindex="-1" autocomplete="off" aria-hidden="true">
      <p><button type="submit">Send</button> <span class="note" role="status"></span></p>
    </form></section></main>`;
  document.title = 'About — ' + SITE.name;
  const f = app.querySelector('form'), note = f.querySelector('.note'), open = app.querySelector('.open');
  // Contact opens the small form in place, and closes it again
  open.addEventListener('click', () => { f.hidden = !f.hidden; open.setAttribute('aria-expanded', String(!f.hidden)); if (!f.hidden) f.querySelector('input').focus(); });
  f.addEventListener('submit', async ev => {
    ev.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    if (!d.name.trim() || !/^\S+@\S+\.\S+$/.test(d.email) || !d.message.trim()) { note.textContent = 'Please fill in your name, a valid email and a message.'; return; }
    if (!SITE.formKey) { note.textContent = 'The form is not connected yet.'; return; }
    note.textContent = 'Sending…'; f.querySelector('button').disabled = true;
    try {
      if (d.botcheck) throw 0;
      const r = await fetch('https://formsubmit.co/ajax/' + SITE.formKey, {method: 'POST', headers: {'Content-Type': 'application/json', Accept: 'application/json'},
        body: JSON.stringify({name: d.name, email: d.email, message: d.message, _subject: 'aaaeeo.com — ' + d.name, _replyto: d.email, _template: 'basic', _captcha: 'false'})});
      const j = await r.json();
      if (String(j.success) !== 'true') throw 0;
      f.innerHTML = '<p>Sent. Thank you.</p>';
    } catch (e) { note.textContent = 'It did not send. Please try again.'; f.querySelector('button').disabled = false; }
  });
}
// the old contact address opens About
function pContact() { pAbout(); }
function pProjects() {
  page('workroom');
  app.innerHTML = header('workroom') + `<main class="g">${PROJECTS.map((p, i) =>
    `<section class="l">${record([['No.', String(i + 1).padStart(2, '0')], ['Type', esc(p.kind)], ['Date', esc(p.date)]])}</section>
     <section class="m item"><h1>${esc(p.title)}</h1>${p.text ? `<p class="gray">${notes(p.text, p.fn = [])}</p>` : ''}</section><section class="n">${margin(p.fn || [])}</section>`).join('')}</main>`;
  document.title = 'Workroom — ' + SITE.name;
}

function count(r) {
  if (!SITE.counter) return;
  if (!window.goatcounter) { window.goatcounter = {no_onload: true}; const sc = document.createElement('script'); sc.async = true; sc.src = 'https://gc.zgo.at/count.js';
    sc.dataset.goatcounter = `https://${SITE.counter}.goatcounter.com/count`; sc.onload = () => count(r); document.head.appendChild(sc); return; }
  if (window.goatcounter.count) window.goatcounter.count({path: '/' + r});
}
function render() {
  const r = current(), key = where(), back = !fresh; fresh = false;
  if (!back) MEMO[key] = {};
  shown = ''; count(r);
  const settle = () => { shown = key; const y = back && MEMO[key] ? MEMO[key].y || 0 : 0; scrollTo(0, y); requestAnimationFrame(() => scrollTo(0, y)); };
  if (r === '') { pHome(); return settle(); }
  return load().then(L => { route(r, L); settle(); });
}
function route(r, L) {
  {
    if (r === 'about') return pAbout();
    if (r === 'contact') return pContact();
    if (r === 'workroom' || r === 'projects') return pProjects();
    if (r === 'darkroom') return pDark();
    if (/^\d\.\d{3}$/.test(r)) { const e = L.items.find(x => x.no === r); return e ? pEntry(e) : pRoom(''); }
    if (r === 'library' || r.startsWith('library/')) { const m = r.match(/^library\/terms\/(.+)$/); return pRoom(m ? L.concepts.find(c => slug(c) === m[1]) || '' : ''); }
    page(''); app.innerHTML = header('') + `<main class="g"><section class="m"><p class="gray">Nothing here.</p></section></main>`;
  }
}
render();
}
