# AIEDTech Research Forum (Astro + Pages CMS)

This website is built with **Astro 5** (static output preserving exact `.html` URLs for Google Scholar continuity) and configured for **Pages CMS** so lab members can add/edit papers, team members, milestones, and FAQs visually from a web dashboard without editing HTML.

## Local Development

```bash
npm install
npm run dev       # Live local dev server
npm run build     # Outputs production static site to dist/
npm run preview   # Preview dist/ locally
```

## Visual Editing (WordPress-like Dashboard via Pages CMS)

1. Push this folder to a **GitHub repository**.
2. Visit [app.pagescms.org](https://app.pagescms.org) and sign in with GitHub.
3. Select your repository — Pages CMS automatically reads [`.pages.yml`](.pages.yml) and presents forms for:
   - **Publications & Papers** (`src/content/publications/`)
   - **Team & Collaborators** (`src/content/team/`)
   - **Lab Milestones** (`src/content/milestones/`)
   - **FAQs** (`src/content/faqs/`)
   - **PDF & Photo uploads** (`public/papers/`, `public/images/`, `public/assets/`)
4. Every save commits directly to GitHub and triggers an automatic rebuild in ~15 seconds.

Adding a new paper automatically updates:
- Its dedicated page (`/papers/<slug>.html` or `/news/<slug>.html`) with Google Scholar `citation_*` meta tags & JSON-LD
- The Home page latest dispatch, news feed, and featured works
- `/publications.html` tallies, analytics charts, filters, and APA/BibTeX/RIS copy buttons
- Author CV publication lists (`/shakib.html`, `/jabe.html`)
- `/assets/data/papers.json` (used by the global `⌘K` search palette)
- `/sitemap.xml`

## Deployment (Free, Fast, Zero Database)

### Option A: GitHub Pages (Active — Zero Nameserver Changes)
Every push to `main` (including saves from **Pages CMS**) automatically triggers [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), builds the Astro site into `dist/`, and deploys it to GitHub Pages with custom domain [`public/CNAME`](public/CNAME) (`aiedtech.org`).

No DNS nameserver transfer is required — keep your domain registrar's nameservers and webmail/MX records untouched, and point only:
- 4 `A` records for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
- 1 `CNAME` record for `www`: `iskb-official.github.io`

### Option B: InfinityFree / Manual FTP
Run `npm run build` and upload the contents of `dist/` into your host's `htdocs/` directory.
