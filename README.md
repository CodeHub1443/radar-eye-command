# SENTINEL C2 — Perimeter Monitoring

SENTINEL C2: a perimeter command-and-control console for real-time, AI-driven monitoring across camera feeds.

<!-- TODO: add docs/screenshot.png (1440x900) -->

> **Demo · simulated data.** Figures, names, orders and events in this app are simulated. Brand names are illustrative and are not client data.

## Design notes

- Live monitoring home for perimeter camera feeds.
- Incident handling, map view and camera management as focused routes.
- System-health page for the camera and sensor estate.
- Analytics for detection trends.

## Stack

TanStack Start (React, SSR) · TypeScript · Tailwind CSS · Radix UI · Recharts. Deploys to Vercel through Nitro.

## Run locally

```bash
bun install
bun run dev      # development server
bun run build    # production build to .vercel/output
```

## Structure

- `src/routes/`: analytics, cameras, health, incidents, index, map, settings
- `src/components/`: UI and views
- `src/server.ts`: SSR entry with error handling

---

Built by **Tanvir Tabassum** · [TDI (The Data Island)](https://www.thedataisland.com/) · [tanvir.cc](https://tanvir.cc)
All rights reserved.
