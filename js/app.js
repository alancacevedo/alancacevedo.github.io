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
  arena: 'https://www.are.na/period-jrq17mezpck',
  about: [
    // the approved bio goes here, one paragraph per line
    'Alan Acevedo is a designer based in New York.'
  ],
  request: 'CV and portfolio available upon request.'
};
const PROJECTS = [
  {title: 'Photographs', kind: 'Zine', date: 'December 2026', text: 'A selection of photographs, printed.'},
  {title: 'Dreams', kind: 'Zine', date: 'December 2026', text: "A selection of this year's dreams, written down."}
];
const NAV = [['projects', 'Projects'], ['about', 'About'], ['contact', 'Contact'], ['library', 'Reading Room']];
/* The chapters of the formation, in order. A chapter with no entries yet still shows, in gray.
   Tag an entry with one of these in the "chapter" column of library.csv. */
const FORMATION = ['Texas A&M', 'Barcelona', 'Los Angeles', 'Princeton', 'Tokyo', 'Milan', 'New York'];

/* The reading room is built from library.csv. Each index is one way in. */
const ROOMS = {
  library: {
    file: 'library.csv', label: 'Reading Room',
    intro: 'A reading room of a formation, in architecture and beyond it: texts, books, buildings, places, practices, films, artists, lectures, trips. Choose a way in.',
    indexes: [
      {key: 'terms', label: 'Terms', of: e => e.terms},
      {key: 'names', label: 'Names', of: e => { if (e.type === 'periodical') return []; const n = names(e.author); return n.length ? n : (['practice', 'artist'].includes(e.type) ? [e.title] : []); }},
      {key: 'formation', label: 'Formation', of: e => (e.chapter || '').split(',').map(c => c.trim()).filter(Boolean), order: FORMATION}
    ],
    meta: e => [e.author, [e.year, e.place].filter(Boolean).join(', '), e.visited ? 'Visited ' + e.visited : '', e.borrowed ? 'Borrowed ' + e.borrowed : ''],
    line: e => [e.author, e.year].filter(Boolean).join(', ')
  }
};

/* =====================================================================
   ROUTING
   own domain:  /library  /library/terms/water  /library/names/peter-eisenman  /library/formation/princeton  /0.005
   preview:     #library  #library-terms-water  #library-names-peter-eisenman  #library-formation-princeton  #0-005
   ===================================================================== */
const PATH = document.documentElement.dataset.routing === 'path';
const app = document.getElementById('app');
const href = r => PATH ? '/' + r : '#' + (r ? r.replace(/[./]/g, '-') : 'home');
function current() {
  if (PATH) return decodeURIComponent(location.pathname.replace(/^\/+|\/+$/g, ''));
  let h = decodeURIComponent(location.hash.slice(1));
  if (h === 'home') return '';
  if (/^\d-\d{3}$/.test(h)) return h.replace('-', '.');
  for (const room of Object.keys(ROOMS)) if (h.startsWith(room + '-')) {
    let rest = h.slice(room.length + 1);
    for (const ix of ROOMS[room].indexes) if (rest === ix.key || rest.startsWith(ix.key + '-')) return room + '/' + ix.key + (rest === ix.key ? '' : '/' + rest.slice(ix.key.length + 1));
    return room + '/' + rest;
  }
  return h;
}
if (PATH) {
  document.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey || a.target === '_blank') return;
    const h = a.getAttribute('href') || ''; if (!h.startsWith('/') || h.startsWith('//')) return;
    e.preventDefault(); history.pushState(null, '', h); render();
  });
  addEventListener('popstate', render);
} else addEventListener('hashchange', render);

/* =====================================================================
   DATA
   ===================================================================== */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const slug = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function names(s) {
  return (s || '').replace(/\((eds?\.)\)/g, '').split(/,\s*|\s+and\s+|\s+with\s+/).map(x => x.trim()).filter(x => x && !/^(et al\.?)$/.test(x));
}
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
const DATA = {};
function load(room) {
  if (DATA[room]) return Promise.resolve(DATA[room]);
  return fetch((PATH ? '/' : '') + ROOMS[room].file, {cache: 'no-cache'}).then(r => r.text()).then(t => {
    const items = csv(t).filter(e => e.no && e.title).map(e => {
      const terms = (e.terms ? e.terms.split(',') : []).map(s => s.trim().toLowerCase()).filter(Boolean);
      if (e.type && !terms.includes(e.type.toLowerCase())) terms.push(e.type.toLowerCase());
      return {...e, terms};
    });
    const idx = {};
    for (const ix of ROOMS[room].indexes) {
      const m = new Map();
      for (const e of items) for (const k of ix.of(e)) { if (!m.has(k)) m.set(k, []); m.get(k).push(e); }
      idx[ix.key] = m;
    }
    return (DATA[room] = {items, idx});
  }).catch(() => (DATA[room] = {items: [], idx: Object.fromEntries(ROOMS[room].indexes.map(ix => [ix.key, new Map()]))}));
}
const roomOf = () => 'library';

/* =====================================================================
   PAGES
   ===================================================================== */
const header = active => `<header class="top"><a href="${href('')}">${esc(SITE.name)}</a>
  <nav>${NAV.map(([r, t]) => `<a href="${href(r)}"${r === active ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav></header>`;

// three columns: an index → its entries → one entry
function pRoom(room, ixKey, key, entry) {
  const R = ROOMS[room], D = DATA[room], ix = R.indexes.find(i => i.key === ixKey) || R.indexes[0];
  const map = D.idx[ix.key];
  const sortKey = ix.key === 'names' ? k => k.split(' ').slice(-1)[0] + ' ' + k : k => k;
  const keys = ix.order ? [...ix.order, ...[...map.keys()].filter(k => !ix.order.includes(k))]
    : [...map.keys()].sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  const base = room + '/' + ix.key + '/';
  let letter = '';
  const col1 = keys.map(k => {
    if (!map.has(k)) return `<li class="empty">${esc(k)}</li>`;
    const L = sortKey(k)[0].toUpperCase(); const head = !ix.order && L !== letter ? `<li class="letter">${esc(L)}</li>` : ''; letter = L;
    return head + `<li><a href="${href(base + slug(k))}"${k === key ? ' aria-current="true"' : ''}>${esc(k)}</a> <span class="n">${map.get(k).length}</span></li>`;
  }).join('');
  const modes = R.indexes.length > 1 ? `<p class="modes">${R.indexes.map(i => `<a href="${href(room + '/' + i.key)}"${i === ix ? ' aria-current="true"' : ''}>${i.label}</a>`).join('<span class="sep"> / </span>')}</p>` : '';
  const when = e => Date.parse('1 ' + (e.borrowed || e.visited || '')) || 0;
  const list = key ? map.get(key).slice().sort(key === 'borrowed' ? (a, b) => when(a) - when(b) : (a, b) => a.no < b.no ? -1 : 1) : [];
  const col2 = key ? `<p class="back"><a href="${href(room + '/' + ix.key)}">${ix.label}</a></p><p class="head">${esc(key)}</p><ol>${list.map(e =>
    `<li><a href="${href(e.no)}"${entry && e.no === entry.no ? ' aria-current="true"' : ''}><span class="t">${esc(e.title)}</span><span class="m">${esc(R.line(e))}</span></a></li>`).join('')}</ol>` : '';
  const col3 = entry ? `<p class="back"><a href="${href(base + slug(key))}">${esc(key)}</a></p>
    <p class="no">${esc(entry.no)}${entry.type ? ' · ' + esc(entry.type) : ''}${entry.status ? ' · ' + esc(entry.status) : ''}</p><h1>${esc(entry.title)}</h1>
    ${R.meta(entry).filter(Boolean).map(v => `<p class="m">${esc(v)}</p>`).join('')}
    ${entry.note ? `<p class="note">${esc(entry.note)}</p>` : ''}
    ${names(entry.author).length && room === 'library' ? `<p class="who">${names(entry.author).map(n => `<a href="${href('library/names/' + slug(n))}">${esc(n)}</a>`).join('<span class="sep">, </span>')}</p>` : ''}
    ${entry.chapter ? `<p class="who where">${[...(entry.chapter || '').split(',').map(c => c.trim()).filter(Boolean).map(c => `<a href="${href('library/formation/' + slug(c))}">${esc(c)}</a>`)].filter(Boolean).join('<span class="sep">, </span>')}</p>` : ''}
    <p class="terms">${entry.terms.map(t => `<a href="${href(room + '/terms/' + slug(t))}"${t === key ? ' aria-current="true"' : ''}>${esc(t)}</a>`).join('<span class="sep">, </span>')}</p>
    ${entry.link ? `<p><a class="ext" href="${esc(entry.link)}" target="_blank" rel="noopener">${esc(entry.link.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '').slice(0, 48))} ↗</a></p>` : ''}` : '';
  const depth = entry ? 3 : key ? 2 : 1;
  app.innerHTML = header(room) + `<main class="lib" data-depth="${depth}">
    <section class="c1" aria-label="${ix.label}">${modes}<ul>${col1}</ul></section>
    <section class="c2" aria-label="Entries">${col2}</section>
    <section class="c3" aria-label="Entry">${col3}</section></main>`;
  const on = app.querySelector('.c1 ul [aria-current]'); if (on) on.scrollIntoView({block: 'nearest'});
  document.title = (entry ? entry.title : key || R.label) + ' — ' + SITE.name;
}

// the threshold: a constellation. Every entry is a point; terms that appear together pull together,
// so points gather near what they share. Choose a point and lines draw to everything it is connected to.
const QUIET = new Set(['borrowed']);   // terms that do not draw lines (too general)
function hash(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
function layout(D) {
  if (D.pos) return D.pos;
  const types = new Set(D.items.map(e => (e.type || '').toLowerCase()));
  const count = new Map();
  for (const e of D.items) for (const t of e.terms) count.set(t, (count.get(t) || 0) + 1);
  const keep = t => !types.has(t) && !QUIET.has(t) && count.get(t) >= 2 && count.get(t) <= 60;
  const T = [...count.keys()].filter(keep), ti = new Map(T.map((t, i) => [t, i]));
  const co = new Map();
  for (const e of D.items) { const ts = e.terms.filter(keep).map(t => ti.get(t));
    for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) { const k = Math.min(ts[i], ts[j]) + ':' + Math.max(ts[i], ts[j]); co.set(k, (co.get(k) || 0) + 1); } }
  const P = T.map(t => ({x: Math.cos(hash(t) * 6.283) * 300, y: Math.sin(hash(t) * 6.283) * 300}));
  const E = [...co].map(([k, w]) => { const [i, j] = k.split(':').map(Number); return [i, j, w]; });
  for (let it = 0; it < 260; it++) {
    const cool = 1 - it / 260, F = P.map(() => ({x: 0, y: 0}));
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      let dx = P[i].x - P[j].x, dy = P[i].y - P[j].y, d2 = dx * dx + dy * dy + 1, f = 2600 / d2;
      F[i].x += dx * f; F[i].y += dy * f; F[j].x -= dx * f; F[j].y -= dy * f; }
    for (const [i, j, w] of E) { const dx = P[j].x - P[i].x, dy = P[j].y - P[i].y, f = 0.004 * Math.min(w, 6);
      F[i].x += dx * f; F[i].y += dy * f; F[j].x -= dx * f; F[j].y -= dy * f; }
    P.forEach((p, i) => { F[i].x -= p.x * 0.01; F[i].y -= p.y * 0.01;
      const m = Math.hypot(F[i].x, F[i].y), cap = 12 * cool + 0.5; if (m > cap) { F[i].x *= cap / m; F[i].y *= cap / m; }
      p.x += F[i].x; p.y += F[i].y; });
  }
  const pos = new Map();
  for (const e of D.items) {
    const ts = e.terms.filter(keep); let x = 0, y = 0;
    if (ts.length) { for (const t of ts) { x += P[ti.get(t)].x; y += P[ti.get(t)].y; } x /= ts.length; y /= ts.length; }
    else { x = (hash(e.no) - .5) * 500; y = (hash(e.no + 'y') - .5) * 500; }
    const a = hash(e.no) * 6.283, r = 6 + hash(e.no + 'r') * 22; pos.set(e.no, {x: x + Math.cos(a) * r, y: y + Math.sin(a) * r});
  }
  const xs = [...pos.values()].map(p => p.x), ys = [...pos.values()].map(p => p.y);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  for (const p of pos.values()) { p.x = (p.x - x0) / (x1 - x0 || 1); p.y = (p.y - y0) / (y1 - y0 || 1); }
  D.keep = keep;
  return (D.pos = pos);
}
// what an entry shares with others: the same person, place or term
function ties(D, e) {
  const groups = [];
  const add = (label, href_, list) => { list = list.filter(x => x !== e); if (list.length) groups.push({label, href: href_, list}); };
  for (const n of ROOMS.library.indexes[1].of(e)) add(n, 'library/names/' + slug(n), D.idx.names.get(n) || []);
  for (const t of e.terms.filter(D.keep)) add(t, 'library/terms/' + slug(t), D.idx.terms.get(t) || []);
  return groups;
}
let sel = '';
function pThreshold(room) {
  const R = ROOMS[room], D = DATA[room], pos = layout(D);
  const now = D.items.filter(e => /reading/i.test(e.status || ''));
  const W = 1000, H = 700, pad = 30;
  const X = p => pad + p.x * (W - 2 * pad), Y = p => pad + p.y * (H - 2 * pad);
  app.innerHTML = header(room) + `<main class="sky">
    <section class="side">
      <p class="intro">${esc(R.intro.replace(' Choose a way in.', ''))}</p>
      <input class="find" type="search" placeholder="Search" aria-label="Search the reading room" autocomplete="off">
      <ul class="found"></ul>
      <p class="ways">${R.indexes.map(i => `<a href="${href(room + '/' + i.key)}">${i.label}</a>`).join('')}</p>
      ${now.length ? `<p class="nowh">Reading now</p><ul class="now">${now.map(e => `<li><a href="${href(e.no)}">${esc(e.title)}</a></li>`).join('')}</ul>` : ''}
      <div class="chosen" aria-live="polite"></div>
    </section>
    <svg class="field" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Constellation of ${D.items.length} entries">
      <g class="lines"></g>
      <g class="pts">${D.items.map(e => { const p = pos.get(e.no); return `<circle data-no="${e.no}" cx="${X(p).toFixed(1)}" cy="${Y(p).toFixed(1)}" r="2.6"><title>${esc(e.title)}</title></circle>`; }).join('')}</g>
    </svg>
  </main>`;
  document.title = R.label + ' — ' + SITE.name;
  const svg = app.querySelector('.field'), lines = svg.querySelector('.lines'), chosen = app.querySelector('.chosen');
  const dot = no => svg.querySelector(`circle[data-no="${no}"]`);
  const choose = no => {
    sel = no; const e = D.items.find(x => x.no === no); if (!e) return;
    svg.classList.add('on'); svg.querySelectorAll('.lit,.sel').forEach(c => c.classList.remove('lit', 'sel'));
    const g = ties(D, e), p0 = pos.get(no), near = new Set();
    g.forEach(x => x.list.forEach(o => near.add(o.no)));
    lines.innerHTML = [...near].map(n => { const p = pos.get(n); return `<line x1="${X(p0).toFixed(1)}" y1="${Y(p0).toFixed(1)}" x2="${X(p).toFixed(1)}" y2="${Y(p).toFixed(1)}"/>`; }).join('');
    near.forEach(n => dot(n).classList.add('lit')); dot(no).classList.add('sel');
    const m = ROOMS.library.meta(e).filter(Boolean);
    chosen.innerHTML = `<p class="t"><a href="${href(e.no)}">${esc(e.title)}</a></p>${m.map(x => `<p class="m">${esc(x)}</p>`).join('')}
      ${g.map(x => `<p class="via"><a href="${href(x.href)}">${esc(x.label)}</a></p><ul>${x.list.slice(0, 6).map(o => `<li><a href="#" data-go="${o.no}">${esc(o.title)}</a></li>`).join('')}${x.list.length > 6 ? `<li class="more">${x.list.length - 6} more</li>` : ''}</ul>`).join('')}`;
  };
  svg.addEventListener('click', ev => { const c = ev.target.closest('circle'); if (c) choose(c.dataset.no); else { sel = ''; svg.classList.remove('on'); lines.innerHTML = ''; chosen.innerHTML = ''; svg.querySelectorAll('.lit,.sel').forEach(c => c.classList.remove('lit', 'sel')); } });
  app.querySelector('.sky').addEventListener('click', ev => { const a = ev.target.closest('[data-go]'); if (a) { ev.preventDefault(); choose(a.dataset.go); } });
  const find = app.querySelector('.find'), found = app.querySelector('.found');
  const norm = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  find.addEventListener('input', () => {
    const q = norm(find.value.trim());
    svg.querySelectorAll('.hit').forEach(c => c.classList.remove('hit'));
    if (!q) { svg.classList.remove('q'); found.innerHTML = ''; return; }
    const hits = D.items.filter(e => norm([e.title, e.author, e.place, e.terms.join(' '), e.chapter, e.year].join(' ')).includes(q));
    svg.classList.add('q'); hits.forEach(e => dot(e.no).classList.add('hit'));
    found.innerHTML = hits.slice(0, 8).map(e => `<li><a href="#" data-go="${e.no}">${esc(e.title)}</a></li>`).join('') + (hits.length > 8 ? `<li class="more">${hits.length - 8} more</li>` : hits.length ? '' : '<li class="more">Nothing yet.</li>');
  });
  find.addEventListener('keydown', ev => { if (ev.key === 'Enter') { const a = found.querySelector('[data-go]'); if (a) choose(a.dataset.go); } });
  if (sel) choose(sel);
}
function pHome() { app.innerHTML = `<main class="home"><a href="${href('about')}">${esc(SITE.name)}</a></main>`; document.title = SITE.name; }
function pAbout() {
  app.innerHTML = header('about') + `<main class="page">${SITE.about.map(p => `<p>${esc(p)}</p>`).join('')}<p class="gray req">${esc(SITE.request)}</p></main>`;
  document.title = 'About — ' + SITE.name;
}
function pContact() {
  app.innerHTML = header('contact') + `<main class="page">
    <form class="write" novalidate>
      <label>Name<input name="name" autocomplete="name" required></label>
      <label>Email, to reply<input name="email" type="email" autocomplete="email" required></label>
      <label>Message<textarea name="message" rows="7" required></textarea></label>
      <input type="checkbox" name="botcheck" class="trap" tabindex="-1" autocomplete="off" aria-hidden="true">
      <p><button type="submit">Send</button> <span class="note" role="status"></span></p>
    </form>
    <p class="req"><a class="u" href="${esc(SITE.arena)}" target="_blank" rel="noopener">Are.na</a></p></main>`;
  document.title = 'Contact — ' + SITE.name;
  const f = app.querySelector('form'), note = f.querySelector('.note');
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
function pProjects() {
  app.innerHTML = header('projects') + `<main class="page projects"><ol>${PROJECTS.map(p => `<li><p>${esc(p.title)}</p><p class="m">${esc(p.kind)}, ${esc(p.date)}</p>${p.text ? `<p class="m">${esc(p.text)}</p>` : ''}</li>`).join('')}</ol></main>`;
  document.title = 'Projects — ' + SITE.name;
}

const last = {library: ''};
function count(r) {
  if (!SITE.counter) return;
  if (!window.goatcounter) { window.goatcounter = {no_onload: true}; const sc = document.createElement('script'); sc.async = true; sc.src = 'https://gc.zgo.at/count.js';
    sc.dataset.goatcounter = `https://${SITE.counter}.goatcounter.com/count`; sc.onload = () => count(r); document.head.appendChild(sc); return; }
  if (window.goatcounter.count) window.goatcounter.count({path: '/' + r});
}
function render() {
  const r = current();
  count(r);
  if (r === '') return pHome();
  if (r === 'about') return pAbout();
  if (r === 'contact') return pContact();
  if (r === 'projects') return pProjects();
  const isEntry = /^\d\.\d{3}$/.test(r);
  const room = isEntry ? roomOf(r) : r.split('/')[0];
  if (ROOMS[room]) return load(room).then(D => {
    const R = ROOMS[room];
    let parts = isEntry ? [] : r.split('/').slice(1), ixKey = R.indexes[0].key, key = '', entry = null;
    if (!isEntry && !parts.length) return pThreshold(room);
    if (parts[0] && R.indexes.some(i => i.key === parts[0])) { ixKey = parts.shift(); }
    if (parts[0]) key = [...D.idx[ixKey].keys()].find(k => slug(k) === parts[0]) || '';
    if (isEntry) {
      entry = D.items.find(e => e.no === r) || null;
      if (entry) {
        const prev = last[room];
        if (prev && prev.ix && (R.indexes.find(i => i.key === prev.ix).of(entry)).includes(prev.key)) { ixKey = prev.ix; key = prev.key; }
        else { ixKey = R.indexes[0].key; key = R.indexes[0].of(entry)[0] || ''; }
      }
    }
    last[room] = {ix: ixKey, key};
    pRoom(room, ixKey, key, entry);
  });
  app.innerHTML = header('') + `<main class="page"><p class="gray">Nothing here.</p></main>`;
}
render();
}
