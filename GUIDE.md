# aaaeeo.com — how the site works

Updated 22 December 2026.

## The files

- `index.html` and `404.html` — the same page shell. GitHub Pages sends every address to it, and `js/app.js` draws the page.
- `js/app.js` — everything the site does. The text of the site (the About line, the Workroom) is at the top, under SETTINGS.
- `css/site.css` — how it looks. Instrument Sans (SIL Open Font License), loaded from jsDelivr.
- `library.csv` — the reading room. One row per entry: no, type, title, author, year, place, visited, borrowed, chapter, terms, status, note, link.

After changing `site.css` or `app.js`, raise the `?v=` date in both `index.html` and `404.html` so browsers load the new file. GitHub Pages takes about a minute to publish and up to ten minutes to refresh its cache.

## The reading room

- **Arrival.** aaaeeo.com opens on the concepts alone, spaced by relation: concepts that share texts sit close, concepts that share none stand apart and rise or sink a little. The list and search appear once a concept is chosen. (`HOME = 'drift'` in `app.js`.)
- **Concepts** come from the `terms` column. Places (america, japan, mexico, brazil), forms (monograph, magazine, manifesto, conversation, exhibition), `borrowed` and the entry's own type are not concepts.
- **Shelves.** Each entry stands on the shelf of its first concept, so the order of `terms` matters: the first one is its shelf. Shelves run a to z; on a shelf, oldest first, undated last.
- **Numbers** (0.001, 0.002 …) are worked out from the shelves at every visit. A new entry takes its place among its neighbours and the numbers after it move up by one. The `no` column in `library.csv` is only an identifier; it does not set the order.
- **Addresses** come from titles (`/shelf/the-organic-machine`), so links never move. Old number links still open the right entry.
- **Links.** Put a link in `link` only for sources anyone can open without signing up. Entries with a link show ↗.
- **Status.** Leave `status` empty. What is being read is not shown on the site.

## Adding an entry

Add a row to `library.csv` with any unused `no`, a title, author, year and terms, first concept first. Nothing else is needed: it finds its shelf.

## Closing the site while it is updated

In `app.js`, set `const CLOSED = true;` and every page shows one line, "Updating." Set it back to `false` when done.

## Left in the repository, not shown

`darkroom/` holds six film photographs from VIS 313. The site no longer shows them.
