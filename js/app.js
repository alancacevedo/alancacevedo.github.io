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
    'Tracing how thought takes form: in text and image, concept and building, figure and place, and the forces running through them.'
  ],
  request: 'A project by Alan Acevedo.'   // an optional gray line under the bio
};
const PROJECTS = [
  {title: 'Photographs', kind: 'Zine', date: 'December 2026', text: 'A selection of photographs, printed.'},
  {title: 'Dreams', kind: 'Zine', date: 'December 2026', text: "A selection of this year's dreams, written down."}
];
/* CLOSED: while the site is being updated, set to true and every page on aaaeeo.com shows one line, "Updating."
   The preview is never closed. Set back to false when the update is done. */
const CLOSED = false;
// what the + opens: the reading room first, then the workroom, then who and how to reach
const NAV = [['library', 'Reading Room'], ['workroom', 'Workroom'], ['about', 'About']];
const FRAMES = [];   // photographs are left out for now
const INTRO = '';   // an optional line at the top of the Reading Room; leave empty for none
// entries of these types stay in library.csv but are not shown (people, not texts or works)
const HIDE_TYPES = ['practice', 'artist'];
/* IMAGES: a reference image for an entry, by its number. Put the file in images/ and add a line:
   '0.218': {file: 'images/261222_0.218.jpg', credit: 'ArchEyes'}   (credit is who made or published the image)
   An entry with an image or a link can be opened: it reads black in the catalogue; the rest stay gray. */
const IMAGES = {};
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
  if (h.startsWith('shelf-')) return 'shelf/' + h.slice(6);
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
    /* THE ORDER: shelves by concept. Each entry stands on the shelf of its first concept (the first term in
       library.csv); shelves run a to z, like the concepts above; on a shelf, oldest first, undated last; entries without a concept stand at the very end.
       The number is the place on the shelves, worked out at every visit, so a new entry takes its place
       among its neighbours instead of going to the end. The address comes from the title, so it never moves. */
    const yr = e => { const m = String(e.year || '').match(/(\d{3,4})/); return m ? (/BCE/.test(e.year) ? -+m[1] : +m[1]) : Infinity; };
    for (const e of items) e.shelf = e.concepts[0] || '';
    items.sort((a, b) => (!a.shelf - !b.shelf) || a.shelf.localeCompare(b.shelf) || yr(a) - yr(b) || a.title.localeCompare(b.title));
    items.forEach((e, i) => { e.id = e.no; e.no = '0.' + String(i + 1).padStart(3, '0'); });
    const seen = new Map(); for (const e of items) { const k = slug(e.title); seen.set(k, (seen.get(k) || 0) + 1); }
    for (const e of items) e.at = 'shelf/' + (seen.get(slug(e.title)) > 1 && e.author ? slug(e.title + ' ' + e.author) : slug(e.title));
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
const counts = () => ({workroom: PROJECTS.length, library: LIB ? LIB.items.length : ''});
// one mark at the top left of every page: + opens the rooms, × closes them
const header = active => { const n = counts(); return `<header class="top"><button type="button" class="plus" aria-expanded="false" aria-controls="rooms" aria-label="Open the rooms">+</button>
  <nav id="rooms" aria-label="Rooms" hidden>${NAV.map(([r, t]) => `<a href="${href(r)}"${r === active ? ' aria-current="page"' : ''}>${t}${n[r] !== undefined && n[r] !== '' ? `<sup>${n[r]}</sup>` : ''}</a>`).join('')}</nav></header>`; };
document.addEventListener('click', ev => {
  const b = ev.target.closest('.plus'); if (!b) return;
  const nav = document.getElementById('rooms'), open = nav.hidden;
  nav.hidden = !open; b.setAttribute('aria-expanded', String(open)); b.textContent = open ? '×' : '+';
  b.setAttribute('aria-label', open ? 'Close the rooms' : 'Open the rooms');
});
addEventListener('keydown', ev => { if (ev.key === 'Escape') { const b = document.querySelector('.plus[aria-expanded="true"]'); if (b) b.click(); } });
const page = name => { document.body.className = name === 'home' ? 'home' : ''; };
// a citation: books, films and periodicals in italics, texts in quotation marks, buildings and the rest in roman
const cite = e => {
  const t = esc(e.title);
  const title = ['book', 'film', 'periodical'].includes(e.type) ? `<i>${t}</i>` : e.type === 'text' ? `“${t}”` : t;
  const rest = [e.author, e.year].filter(Boolean).map(esc).join(', ');
  return `<span class="t">${title}</span>${rest ? `<span class="gray">, ${rest}</span>` : ''}`;
};
const termsHref = list => list.length ? href('library/terms/' + list.map(slug).join('+')) : href('library');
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
const ext = url => `<a class="ext" href="${esc(url)}" target="_blank" rel="noopener">${esc(url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0])} ↗︎</a>`;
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
/* THE READING ROOM: the concepts, each with how many texts hold it; choose one or several and the texts
   they share are listed below. Pointing at a concept shows the concepts it shares texts with. */
function pRoom(sel, bare) {
  const L = LIB; sel = (sel || []).filter(c => L.by.has(c));
  const toggle = c => sel.includes(c) ? sel.filter(x => x !== c) : [...sel, c];
  page('library');
  /* SPACED BY RELATION: on the open field, the space before each concept says how far it is from the one before:
     neighbours that share texts sit close; those that share nothing stand far apart. */
  const gapBefore = i => { if (i === 0) return 0; const a = L.concepts[i - 1], b = L.concepts[i];
    const m = (L.co.get(a).get(b) || 0) / Math.min(L.by.get(a).length, L.by.get(b).length);
    return m ? +(0.35 + (1 - Math.min(m * 2, 1)) * 1.6).toFixed(2) : +(2.2 + ((a.length * 7 + b.length * 3) % 9) * 0.55).toFixed(2); };
  // and it rises or sinks a little when it shares nothing with the one before, so the lines do not sit neatly
  const lift = i => { if (i === 0) return 0; const a = L.concepts[i - 1], b = L.concepts[i]; if (L.co.get(a).get(b)) return 0;
    const h = [...(a + b)].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) % 997, 7); return +(((h % 9) - 4) * 0.16).toFixed(2); };
  app.innerHTML = header('library') + `<main class="pg room${bare === 'spread' ? ' spread' : bare === 'drift' ? ' drift' : ''}">
    <p class="concepts" aria-label="Concepts">${L.concepts.map((c, i) =>
      `${bare === 'drift' && i ? ` <span class="gp" style="width:${gapBefore(i)}em"></span>` : ''}<a href="${termsHref(toggle(c))}" data-c="${esc(c)}"${bare === 'drift' ? ` style="top:calc(var(--lf) * ${lift(i)})"` : ''}${sel.includes(c) ? ' class="sel" aria-pressed="true"' : ''}><span>${esc(c)}</span><sup>${L.by.get(c).length}</sup></a>${i < L.concepts.length - 1 ? '<span class="c">, </span>' : ''}`).join('')}</p>
    ${bare ? '' : `<div class="tools">
      <input class="find" type="search" placeholder="Search" aria-label="Search the reading room" autocomplete="off">
      <p class="state gray" aria-live="polite"></p>
    </div>
    <ol class="rows" aria-label="Texts"></ol>`}
  </main>`;
  document.title = (sel.length ? sel.map(cap).join(', ') + ' — ' : 'Reading Room — ') + SITE.name;
  if (bare) { const P0 = app.querySelector('.concepts'), ls = [...P0.querySelectorAll('a')];
    if (matchMedia('(hover:hover)').matches) {
      P0.addEventListener('mouseover', ev => { const a = ev.target.closest('a'); if (!a) return; P0.classList.add('lit'); const near = L.co.get(a.dataset.c); ls.forEach(x => x.classList.toggle('near', x === a || near.has(x.dataset.c))); });
      P0.addEventListener('mouseleave', () => { P0.classList.remove('lit'); ls.forEach(x => x.classList.remove('near')); }); }
    return; }
  const P = app.querySelector('.concepts'), rows = app.querySelector('.rows'), state = app.querySelector('.state'), find = app.querySelector('.find');
  const links = [...P.querySelectorAll('a')];
  const base = () => sel.reduce((es, c) => es.filter(e => e.concepts.includes(c)), L.items);
  // the counts answer the choice: with concepts chosen, each count is how many of the chosen texts also hold it
  const paint = (es, preview) => {
    if (!sel.length && !preview) { P.classList.remove('lit'); links.forEach(a => { a.querySelector('sup').textContent = L.by.get(a.dataset.c).length; a.classList.remove('near'); }); return; }
    P.classList.add('lit');
    const n = new Map(); for (const e of es) for (const c of e.concepts) n.set(c, (n.get(c) || 0) + 1);
    // pointing only changes colour, so nothing moves under the pointer; choosing also recounts
    links.forEach(a => { const k = a.dataset.c, v = n.get(k) || 0;
      a.classList.toggle('near', v > 0 && !sel.includes(k));
      if (!preview) a.querySelector('sup').textContent = v || ''; });
  };
  const show = () => {
    const q = norm(find.value.trim());
    let es = base();
    if (q) es = es.filter(e => norm([e.title, e.author, e.year, e.concepts.join(' ')].join(' ')).includes(q));
    // a shelf's concept, in gray, where its shelf begins
    rows.innerHTML = es.map((e, i) => `${i === 0 || e.shelf !== es[i - 1].shelf ? `<li class="sh" aria-hidden="true"><span></span><span>${esc(e.shelf)}</span></li>` : ''}<li><a href="${href(e.at)}"${e.image ? ` data-img="${esc(e.image)}"` : ''}><span class="num">${esc(e.no)}</span><span>${cite(e)}${e.link ? '<span class="gray"> ↗︎</span>' : ''}</span></a></li>`).join('')
      || '<li class="gray">Nothing shares all of these yet.</li>';
    state.innerHTML = sel.length ? `${es.length} ${es.length === 1 ? 'text shares' : 'texts share'} ${sel.map(esc).join(' and ')}, <a class="u" href="${href('library')}">clear</a>` : `${es.length} of ${L.items.length}`;
    if (q && !sel.length) { P.classList.add('lit'); links.forEach(a => a.classList.toggle('near', norm(a.dataset.c).includes(q))); }
    else paint(es);
  };
  if (matchMedia('(hover:hover)').matches) {
    P.addEventListener('mouseover', ev => { const a = ev.target.closest('a'); if (!a) return; const c = a.dataset.c; paint(base().filter(e => e.concepts.includes(c)), true); links.forEach(x => x.classList.toggle('pt', x === a)); });
    P.addEventListener('mouseleave', () => { links.forEach(x => x.classList.remove('pt')); show(); });
    /* PREVIEWS: pointing at a text that has one shows a page from it, at the right edge */
    const peek = document.createElement('figure'); peek.className = 'peek'; peek.setAttribute('aria-hidden', 'true'); app.querySelector('main').appendChild(peek);
    rows.addEventListener('mouseover', ev => { const a = ev.target.closest('a[data-img]'); if (!a) { peek.classList.remove('on'); return; }
      const src = (PATH ? '/' : '') + 'previews/' + a.dataset.img; if (peek.dataset.src !== src) { peek.dataset.src = src; peek.innerHTML = `<img src="${src}" alt="">`; } peek.classList.add('on'); });
    rows.addEventListener('mouseleave', () => peek.classList.remove('on'));
  }
  find.value = (MEMO[where()] || {}).q || '';
  find.addEventListener('input', () => { MEMO[where()] = {...MEMO[where()], q: find.value}; show(); });
  show();
}


// one text: its title, its record, its note, its concepts, and the texts it shares them with, and why
function pEntry(e) {
  const L = LIB;
  const kin = new Map();
  for (const c of e.concepts) for (const o of L.by.get(c) || []) if (o !== e) kin.set(o, [...(kin.get(o) || []), c]);
  const near = [...kin].sort((a, b) => b[1].length - a[1].length || (a[0].no < b[0].no ? -1 : 1)).slice(0, 12);
  const fn = []; let body = '';
  if (e.note && /\[\[/.test(e.note)) body = notes(e.note, fn);
  else if (e.note) body = esc(e.note);
  const t = esc(e.title), title = ['book', 'film', 'periodical'].includes(e.type) ? `<i>${t}</i>` : e.type === 'text' ? `“${t}”` : t;
  page('library');
  app.innerHTML = header('library') + `<main class="pg entry">
    <p class="back"><a href="#" data-back>Back</a></p>
    ${e.image ? `<figure class="pv"><img src="${(PATH ? '/' : '') + 'previews/' + esc(e.image)}" alt="A page from ${esc(e.title)}" onerror="this.parentNode.remove()"></figure>` : ''}
    <h1>${title}</h1>
    ${e.author || e.year ? `<p class="gray">${[e.author, e.year].filter(Boolean).map(esc).join(', ')}</p>` : ''}
    <dl class="record gap">${[['No.', esc(e.no)], ['Type', esc(kind(e))], ['Place', esc(e.place)], ['Borrowed', esc(e.borrowed)], ['Read', e.link ? ext(e.link) : '']].filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    ${body ? `<p class="note gap">${body}</p>${margin(fn)}` : ''}
    <p class="concepts gap">${e.concepts.map(c => `<a href="${termsHref([c])}">${esc(c)}<sup>${L.by.get(c).length}</sup></a>`).join('<span class="c">, </span>')}</p>
    ${near.length ? `<p class="gray gap">Shares concepts with</p><ol class="kin">${near.map(([o, cs]) =>
      `<li><a href="${href(o.at)}"><span class="num">${esc(o.no)}</span><span>${cite({...o, author: '', year: ''})}<span class="gray">, through ${esc(cs.join(', '))}</span></span></a></li>`).join('')}</ol>` : ''}
  </main>`;
  document.title = e.title + ' — ' + SITE.name;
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
/* THE ENTRANCE: one doorway on the white page, and through it a sliver of the reading room's concepts.
   Stepping through opens the reading room. */
let DOOR = null;
/* THE ARRIVAL: 'drift' (chosen) the concepts alone, spaced by how related they are; the list and search come
   once a concept is chosen. Other arrivals that were tried: 'pair', 'shelf', 'all', 'index', 'field'. */
let HOME = 'drift';
const pick = a => a[Math.floor(Math.random() * a.length)];
function pHomeAt(v) {
  const L = LIB, big = L.concepts.filter(c => L.by.get(c).length >= 4);
  if (v === 'pair') { let a, b; for (let k = 0; k < 50 && !b; k++) { a = pick(big); const n = [...L.co.get(a)].filter(([c, m]) => m >= 2).map(([c]) => c); b = n.length ? pick(n) : null; } return pRoom(b ? [a, b] : [a]); }
  if (v === 'shelf') return pRoom([pick(big)]);
  if (v === 'index') return pRoom([], true);
  if (v === 'field') return pRoom([], 'spread');
  if (v === 'drift') return pRoom([], 'drift');
  return pRoom([]);
}
function pHome() {
  page('home');
  const L = LIB, words = L ? L.concepts.map(c => `${esc(c)}<sup>${L.by.get(c).length}</sup>`).join(', ') : '';
  app.innerHTML = `<main class="home"><a class="door" href="${href('library')}" aria-label="Enter the reading room"><span class="through" aria-hidden="true">${words}</span></a></main>`;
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
  if (CLOSED && PATH) { page(''); app.innerHTML = '<main class="home"><p class="gray">Updating.</p></main>'; document.title = SITE.name; return; }
  const r = current(), key = where(), back = !fresh; fresh = false;
  if (!back) MEMO[key] = {};
  shown = ''; count(r);
  const settle = () => { shown = key; const y = back && MEMO[key] ? MEMO[key].y || 0 : 0; scrollTo(0, y); requestAnimationFrame(() => scrollTo(0, y)); };
  return load().then(L => { route(r, L); settle(); });
}
function route(r, L) {
  {
    if (r === 'about') return pAbout();
    if (r === 'contact') return pContact();
    if (r === 'workroom' || r === 'projects') return pProjects();
    if (r === '' || r.startsWith('home-')) return pHomeAt(r.slice(5) || HOME);
    if (r === 'darkroom') return pRoom([]);
    if (/^\d\.\d{3}$/.test(r)) { const e = L.items.find(x => x.no === r); return e ? pEntry(e) : pRoom([]); }   // old addresses still open
    if (r.startsWith('shelf/')) { const e = L.items.find(x => x.at === r); return e ? pEntry(e) : pRoom([]); }
    if (r === 'library' || r.startsWith('library/')) { const m = r.match(/^library\/terms\/(.+)$/); return pRoom(m ? m[1].split('+').map(k => L.concepts.find(c => slug(c) === k)).filter(Boolean) : []); }
    page(''); app.innerHTML = header('') + `<main class="pg"><p class="gray">Nothing here.</p></main>`;
  }
}
render();
}
