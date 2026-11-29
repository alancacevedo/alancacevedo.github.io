{
/* =====================================================================
   SETTINGS — the text of the site. Edit here, save, push.
   ===================================================================== */
const SITE = {
  name: 'Alan Acevedo',
  email: 'alancacevedo@gmail.com',
  phone: '+1 817 658 2374',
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
      {key: 'names', label: 'Names', of: e => { const n = names(e.author); return n.length ? n : (['practice', 'artist'].includes(e.type) ? [e.title] : []); }},
      {key: 'places', label: 'Places', of: e => e.place ? [e.place] : []},
      {key: 'formation', label: 'Formation', of: e => (e.chapter || '').split(',').map(c => c.trim()).filter(Boolean), order: FORMATION}
    ],
    meta: e => [e.author, [e.year, e.place].filter(Boolean).join(', '), e.visited ? 'Visited ' + e.visited : '', e.borrowed ? 'Borrowed ' + e.borrowed : ''],
    line: e => [e.author, e.year].filter(Boolean).join(', ')
  }
};

/* =====================================================================
   ROUTING
   own domain:  /library  /library/terms/water  /library/names/peter-eisenman  /library/places/tokyo  /0.005
   preview:     #library  #library-terms-water  #library-names-peter-eisenman  #library-places-tokyo  #0-005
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
  return fetch((PATH ? '/' : '') + ROOMS[room].file).then(r => r.text()).then(t => {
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
    ${entry.place || entry.chapter ? `<p class="who where">${[entry.place && `<a href="${href('library/places/' + slug(entry.place))}">${esc(entry.place)}</a>`, ...(entry.chapter || '').split(',').map(c => c.trim()).filter(Boolean).map(c => `<a href="${href('library/formation/' + slug(c))}">${esc(c)}</a>`)].filter(Boolean).join('<span class="sep">, </span>')}</p>` : ''}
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

// the threshold: the room's sentence and its ways in, nothing more until one is chosen
function pThreshold(room) {
  const R = ROOMS[room], D = DATA[room];
  const now = D.items.filter(e => /reading/i.test(e.status || ''));
  app.innerHTML = header(room) + `<main class="page threshold">
    <p class="intro">${esc(R.intro)}</p>
    <ul class="ways">${R.indexes.map(i => `<li><a href="${href(room + '/' + i.key)}">${i.label}</a></li>`).join('')}</ul>
    ${now.length ? `<p class="nowh">Reading now</p><ul class="now">${now.map(e => `<li><a href="${href(e.no)}">${esc(e.title)}</a> <span class="n">${esc(names(e.author)[0] || '')}</span></li>`).join('')}</ul>` : ''}</main>`;
  document.title = R.label + ' — ' + SITE.name;
}
function pHome() { app.innerHTML = `<main class="home"><a href="${href('about')}">${esc(SITE.name)}</a></main>`; document.title = SITE.name; }
function pAbout() {
  app.innerHTML = header('about') + `<main class="page">${SITE.about.map(p => `<p>${esc(p)}</p>`).join('')}<p class="gray req">${esc(SITE.request)}</p></main>`;
  document.title = 'About — ' + SITE.name;
}
function pContact() {
  app.innerHTML = header('contact') + `<main class="page">
    <p><a class="u" href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a><br>${esc(SITE.phone)}</p>
    <p><a class="u" href="${esc(SITE.arena)}" target="_blank" rel="noopener">Are.na</a></p></main>`;
  document.title = 'Contact — ' + SITE.name;
}
function pProjects() {
  app.innerHTML = header('projects') + `<main class="page projects"><ol>${PROJECTS.map(p => `<li><p>${esc(p.title)}</p><p class="m">${esc(p.kind)}, ${esc(p.date)}</p>${p.text ? `<p class="m">${esc(p.text)}</p>` : ''}</li>`).join('')}</ol></main>`;
  document.title = 'Projects — ' + SITE.name;
}

const last = {library: ''};
function render() {
  const r = current();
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
