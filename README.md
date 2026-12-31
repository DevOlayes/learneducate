# Daymark — Daily Task Manager

Educational daily task management application.

## Phase 1 frontend
The responsive dashboard is implemented in `public/`. This phase is frontend-only; task actions are visual placeholders until Phase 2.

## Cloudflare Workers deployment (Wrangler)

This project uses **Workers Static Assets** with Wrangler (not the deprecated Workers Sites format).

- Wrangler config: `wrangler.jsonc`
- Static asset directory: `./public`
- Worker name: `daymark-task-manager`
- Compatibility date: `2026-12-31`

### Local development

```bash
npm install
npm run dev
```

### Deploy

```bash
npm install
npm run deploy
```

For Cloudflare Workers Builds, use:
- Install command: `npm install`
- Build command: leave blank (plain HTML/CSS/JS; no compilation step)
- Deploy command: `npx wrangler deploy`

Cloudflare's Wrangler deployment reads `wrangler.jsonc` and uploads the contents of `public/` as Worker Static Assets. Do not configure this repository as a legacy Workers Sites project or use a Pages build output directory.

## Files
- `public/index.html` — dashboard markup
- `public/styles.css` — responsive premium styling
- `public/app.js` — small UI enhancements
- Root-level copies of the frontend files are retained as the original Phase 1 source.
