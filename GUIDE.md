# How to run this site

This site is plain HTML, CSS and one JavaScript file. It has no build step, framework or database.
What you see is what you upload. If you can edit an HTML file and push to GitHub, you can run it.

---

## 1. What each file does

```
index.html        the empty page shell; the script fills it in
404.html          an exact copy of index.html (lets addresses like /0.217 work on GitHub Pages)
css/site.css      the look: type, gray, spacing, the three columns
js/app.js         the words and the behaviour. Everything you'll usually edit is in the top section.
library.csv       the Reading Room: one row per reference, place, lecture or trip
```

You will mostly touch two files: **library.csv** and the **top of js/app.js**.

---

## 2. Put it on GitHub and online (once)

1. Create a new repository on GitHub named exactly `<your-username>.github.io` (this makes the site live at the root of that address). Public is fine.
2. Upload everything in this folder to it: on the web, use "Add file › Upload files"; or clone it and drag the files in with GitHub Desktop.
3. In the repository, go to **Settings › Pages**. Under "Build and deployment" choose **Deploy from a branch**, select **main** and **/(root)**, then Save.
4. After a minute the site is live at `https://<your-username>.github.io`.
5. **Your domain: aaaeeo.com.** The `CNAME` file in this folder already says `aaaeeo.com`; keep it.
   In **Settings › Pages › Custom domain**, type `aaaeeo.com` and save.
   At the registrar where you bought it, open DNS and add:

   | type | name | value |
   |---|---|---|
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | CNAME | www | `<username>.github.io` (no repo name) |

   Delete any "parking" A or CNAME records the registrar added. DNS can take up to a day.
   Then tick **Enforce HTTPS** in Settings › Pages once it appears (also up to a day).

From then on, **every commit to main publishes the site in about a minute.**

(Netlify or Cloudflare Pages also work: "Import from GitHub", no build command, publish directory `/`. The `_redirects` file is for them.)

---

## 3. See changes on your computer before publishing

The site reads its .csv files, so it needs a small local server; double-clicking index.html won't work.
In Terminal:

```
cd path/to/the/folder
python3 -m http.server
```

Open **http://localhost:8000**. Edit, save, refresh. Press Ctrl+C in Terminal to stop.

Note: this folder is set up for a real domain (`data-routing="path"` in index.html). Locally, start at
http://localhost:8000/ and click through; reloading a deep address like /0.217 needs the live site.

---

## 4. Add or change a reference (Reading Room)

Open **library.csv** in Numbers, Excel or Google Sheets. One row per reference:

| column | what goes in it | example |
|---|---|---|
| no | its address: 0. plus three digits, never reused | 0.325 |
| type | book, text, building, project, practice, film, exhibition, artist, artwork, periodical, landscape, archive, lecture, trip | book |
| title | the title as you want it shown | The Agony of Eros |
| author | people separated by commas or "and"; each becomes a Name | Byung-Chul Han |
| year | first publication or completion; leave blank if unsure | 2012 |
| place | city or region; it becomes a Place | Columbus |
| visited | when you were there, if you were | October 2024 |
| borrowed | when you borrowed it from a library; add the term `borrowed` too | May 2023 |
| chapter | which chapter(s) of your formation it belongs to, separated by commas (see FORMATION in app.js) | Texas A&M, Princeton |
| terms | your index words, separated by commas, lower case | love, body, philosophy |
| status | `reading` puts it under "Reading now"; otherwise leave blank | reading |
| note | one line in your own words, shown when it's opened | |
| link | full web address, optional | https://… |

Then **export as CSV (UTF-8)** with the same name, `library.csv`, and commit it.
In Numbers: File › Export To › CSV, Text Encoding Unicode (UTF-8).

Good habits:
- **Terms are the soul of the index.** Reuse the same word ("body", not sometimes "the body"). A term with one reference is fine, but a term shared by several is where the connections appear.
- Every **type** is automatically a term too, and every **author** is automatically a Name.
- Text with commas is fine; the spreadsheet adds the quotation marks for you.

## 5. The constellation and the three ways in

The Reading Room opens on a constellation: every row of library.csv is a point, and points that share terms gather
together. Choosing a point draws lines to everything that shares a person or a term with it. Search sits above it.

Under the search are three indexes, all built from library.csv: **Terms** (the terms column), **Names** (authors)
and **Formation** (the chapter column). The place column is still shown on each entry, but it is not an index.

- A building you've stood in: type `building`, fill **place** and **visited**.
- A lecture: type `lecture`, title of the talk, speaker as author, place and date (year), chapter.
- A trip: type `trip`, e.g. "Belgium, spring 2024", with the chapter it happened in. The buildings you saw get their own rows with the same visited date.

Formation chapters are listed, in order, at the top of js/app.js:

```js
const FORMATION = ['Texas A&M', 'Barcelona', 'Los Angeles', 'Princeton', 'Tokyo', 'Milan', 'New York'];
```

A chapter with nothing in it yet shows in gray. Add, rename or reorder chapters here; spell them exactly the same in the chapter column.

## 6. Change words: name, About, contact, projects

Open **js/app.js**. Everything editable is in the first block, between the `SETTINGS` lines:

```js
const SITE = {
  name: 'Alan Acevedo',              // header and home page
  email: '…', phone: '…', arena: '…',
  about: [ 'First paragraph.', 'Second paragraph.' ],
  request: 'CV and portfolio available upon request.'
};
const PROJECTS = [
  {title: 'Photographs', kind: 'Zine', date: 'December 2026', text: '…'},
];
const NAV = [['library', 'Reading Room'], ['projects', 'Projects'], ['about', 'About'], ['contact', 'Contact']];
```

Keep the quotation marks and commas exactly as they are. If a sentence contains an apostrophe,
wrap that sentence in double quotes: `"this year's dreams"`.

## 7. Change the look

Open **css/site.css**. The top lines set the whole palette:

```css
--k:#111;      /* text */
--g:#8f8f8f;   /* gray */
font: 400 16px/1.45 "Areal", Arial …   /* one size for everything */
```

## 8. Publishing workflow

edit → check locally → commit with a short message ("add Han, Agony of Eros") → push → live in a minute.
If something looks wrong, GitHub keeps every version: open the file's **History** and restore the last good one.

## 9. If the page goes blank

- Usually it's a typo in js/app.js: a missing quote or comma. In the browser, right-click › Inspect › **Console** shows the line.
- If the Reading Room is empty, library.csv was probably saved in the wrong format: export again as **CSV UTF-8**.
- Hard-refresh (Cmd+Shift+R) after publishing; browsers hold on to old files.
