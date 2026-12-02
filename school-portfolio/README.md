# David Harris · Exercise Science portfolio

A standalone static site (no build step). Content lives in `data.js`; `app.js` renders it.

Preview locally:

```bash
npx serve school-portfolio
```

Deploy to Cloudflare Pages (creates the project on first run):

```bash
npx wrangler pages deploy school-portfolio --project-name david-harris-portfolio
```
