# How to run this site

This site is plain HTML, CSS and one JavaScript file. It has no build step, framework or database.
What you see is what you upload. If you can edit an HTML file and push to GitHub, you can run it.

---

## 1. What each file does

```
index.html        the empty page shell; the script fills it in
404.html          an exact copy of index.html (lets addresses like /0.217 work on GitHub Pages)
css/site.css      the look: one grid, one type size, the black bar, the gray
js/app.js         the words and the behaviour. Everything you'll usually edit is in the top section.
library.csv       the Reading Room: one row per text, book, building, film or object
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
| type | book, text, building, project, film, exhibition, artwork, periodical, landscape, archive (practice and artist rows are kept but not shown) | book |
| title | the title as you want it shown | The Agony of Eros |
| author | shown as a credit under the title; not browsable | Byung-Chul Han |
| year | first publication or completion; leave blank if unsure | 2012 |
| place, visited, chapter | kept for your own records; not shown on the site | |
| borrowed | when you borrowed it from a library; shown in the record | May 2023 |
| terms | the concepts, separated by commas, lower case | philosophy, desire |
| status | `reading` puts it under "Reading now"; otherwise leave blank | reading |
| note | shown as a footnote in the margin; write [[ ]] around parts to make several footnotes | |
| link | full web address, optional; shown in blue under Read | https://… |

Then **export as CSV (UTF-8)** with the same name, `library.csv`, and commit it.
In Numbers: File › Export To › CSV, Text Encoding Unicode (UTF-8).

Good habits:
- **Concepts are the soul of the room.** Reuse the same word ("body", not sometimes "the body"). A concept shared by several entries is where the connections appear.
- Places (america, japan, mexico, brazil) and forms (monograph, magazine, manifesto, conversation, exhibition) written in terms are not shown as concepts; forms appear next to the type. The lists are at the top of js/app.js.
- Text with commas is fine; the spreadsheet adds the quotation marks for you.

## 5. The Reading Room

Every concept sits in one paragraph, with a small number for how many entries hold it. Choosing a concept puts it in the
black bar; the concepts it shares entries with stay black, the rest turn gray, and their small numbers count what they share.
Beneath is the catalogue: number, year, type, then title and author. Down the right edge runs every catalogue number;
the ones in play are black. Each entry shows its record on the left, its concepts in the middle, and what it shares on the right.
Going back (the browser's back, or "Back") returns to the same scroll and search.

## 5b. The Darkroom

Film photographs, one frame at a time, on black. Put the image files in a folder named `darkroom`, then add a line per
frame to FRAMES at the top of js/app.js: `{file: 'darkroom/001.jpg', no: '001', date: 'March 2026', caption: ''}`.

## 6. Change words: name, About, projects, tabs

Open **js/app.js**. Everything editable is in the first block, between the `SETTINGS` lines:

```js
const SITE = {
  name: 'Alan Acevedo',              // header and home page
  arena: '…',
  about: [ 'First paragraph.', 'A sentence with a footnote[[the note]].' ],
  request: ''                        // an optional gray line under the bio
};
const PROJECTS = [
  {title: 'Photographs', kind: 'Zine', date: 'December 2026', text: '…'},
];
const NAV = [['projects', 'Projects'], ['library', 'Reading Room'], ['darkroom', 'Darkroom'], ['about', 'About'], ['contact', 'Contact']];
const FRAMES = [];                   // the Darkroom
const INTRO = '';                    // an optional line at the top of the Reading Room
```

Keep the quotation marks and commas exactly as they are. If a sentence contains an apostrophe,
wrap that sentence in double quotes: `"this year's dreams"`.

## 7. Change the look

Open **css/site.css**. The top lines set the whole palette:

```css
--k:#111;      /* text */
--g:#8f8f8f;   /* gray */
font: 400 16px/1.45 "Helvetica Neue", Helvetica, Arial …   /* one size for everything */
--blue:#1f2bff; /* only for links that leave the site */
```

## 8. Publishing workflow

edit → check locally → commit with a short message ("add Han, Agony of Eros") → push → live in a minute.
If something looks wrong, GitHub keeps every version: open the file's **History** and restore the last good one.

## 9. If the page goes blank

- Usually it's a typo in js/app.js: a missing quote or comma. In the browser, right-click › Inspect › **Console** shows the line.
- If the Reading Room is empty, library.csv was probably saved in the wrong format: export again as **CSV UTF-8**.
- Hard-refresh (Cmd+Shift+R) after publishing; browsers hold on to old files.
