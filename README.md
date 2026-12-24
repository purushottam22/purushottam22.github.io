# purushottam22.github.io

My personal site: <https://purushottam22.github.io>

It is plain HTML, CSS and JavaScript with no build step, no server and no paid service. GitHub Pages hosts it for free.

## What runs in the browser

- **ECG monitor** (`js/ecg.js`): generates a synthetic ECG and finds each beat with a detector based on Pan and Tompkins (1985). It is a demo, not a medical tool.
- **Arnold transformation** (`js/arnold.js`): scrambles an image and restores it after a full period.
- **Ask my résumé** (`js/search.js`): TF-IDF search over the résumé, with no language model.

## Update the site

- Projects, papers, talks and searchable text: `js/data.js`
- Introduction, background and contact: `index.html`
- Résumé: replace `Purushottam_kumar.pdf`

## Run and test

```bash
python -m http.server 8000   # then open http://localhost:8000
node --test tests/ecg.test.mjs
```
