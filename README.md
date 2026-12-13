# AM Global Groups website

The new website for AM Global Groups, Ambasamudram. It replaces https://am-lbid.onrender.com/.

- `site/`: the website (Vite + TypeScript, GSAP, Lenis)
- `reference/`: everything saved from the old site (text, images, logos, old code), with `CONTENT.md` as the content inventory
- `DESIGN.md`: the design plan (colours, type, layout, motion)
- `.claude/skills/`: the frontend-design and webapp-testing skills, so every Claude Code session on this project has them

## Run it

```bash
cd site
npm install
npm run dev
```

## Build

```bash
cd site
npm run build
```

The finished site is in `site/dist/`. It is plain static files and works on any static host.

## Deploy on Vercel

`vercel.json` at the repository root tells Vercel to install and build the `site` folder and serve `site/dist`. In Vercel, choose **Add New → Project**, import this repository and deploy. It works whether Root Directory is left as the repository root or set to `site`; no other settings are needed.

## Before launch, confirm with the client

- The four reviews are from real customers (see the TODO in `site/index.html`).
- The price ranges in `site/src/estimates.ts`. These are copied from the old site.
- Real photos to replace the gallery images in `site/public/img/`. The current ones look AI-generated.
- A business email address to replace the Gmail address.
