# David Harris · Exercise Science portfolio

A standalone static site (no build step). Content lives in `data.js`; `app.js` renders it.

Preview locally:

```bash
npx serve school-portfolio
```

Live at https://david-harris-portfolio.parse-nip.workers.dev

Deploy updates (from the repo root):

```bash
npx wrangler deploy --config school-portfolio/wrangler.jsonc
```
