# Quickstart

The site is a static [Astro](https://astro.build) build using the
[Shirone](https://github.com/LyraVoid/Shirone) theme (2.0.6). There is no server: GitHub Actions
builds `dist/` and publishes it to GitHub Pages.

## Requirements

- Node.js 26.13 or newer
- pnpm 11 (`npm install -g pnpm`)

## Commands

```bash
pnpm install
pnpm dev          # http://localhost:4321, live reload (search returns sample results here)
pnpm build        # dist/, including the search index
pnpm preview      # serve dist/ exactly as published
pnpm test         # unit tests
pnpm test:dist    # after a build: every published URL still exists
pnpm lint
pnpm type-check
```

## Content

| File | Page |
| --- | --- |
| `content/<slug>.md` | `/posts/<slug>/` |
| `content/<slug>.en.md`, `content/<slug>.ja.md` | `/posts/en/<slug>/`, `/posts/ja/<slug>/` |
| `content/pages/<slug>.md` | `/<slug>/` |

The slug is the filename, upper case included. Translations are linked from the post and stay out
of lists, tags and the feed.

### Post frontmatter

```yaml
---
title: "Your Post Title"
date: "YYYY-MM-DD"
excerpt: "Short description for the post"
featured: /thumbnails/your-post.jpg # optional; file in public/thumbnails/, resized at build time
flag: "demo{flag}" # optional; click-to-reveal box after the post
tags:
  - security
  - systems
---
```

- `title` and `date` are required. The build fails, naming the file, when one is missing.
- `draft: true` keeps a post out of the production build.
- The flag is hidden visually only. It is readable in the page source.
- Theme options such as `pinned`, `updated`, `category` and `password` also work: see
  `src/content.config.ts`.

### Page frontmatter

```yaml
---
title: "About"
lastUpdated: "YYYY-MM-DD"
timeline: # optional
  - year: "2024"
    category: "Work"
    place: "Company Name"
    role: "Security Engineer"
    detail: "Team focus and highlights."
---
```

### Markdown

- GitHub alerts (`> [!NOTE]`), KaTeX (`$...$`), Mermaid and tables work, plus the theme's own syntax.
- Images: put files in `public/img/writeups/<slug>/` and reference them as `/img/writeups/<slug>/x.png`.
- Raw HTML is rendered, not stripped. Put literal `<placeholders>` in backticks.
- `name:word{...}` in prose is read as a directive, so put flags in backticks too.

## Customisation

- Site name, menu, sidebar, profile, music, fonts, colours: `src/user/user-config.ts`.
  Every available option is documented in `src/config/`.
- Banner image: `src/assets/images/banner/`.

## Translations

`.github/workflows/deploy.yml` runs `scripts/translate.mjs --all` with `GEMINI_API_KEY` and commits
the missing `.en.md` / `.ja.md` files before building. Locally: `pnpm translate content/<slug>.md`
with the key in `.env.local`.
