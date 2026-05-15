# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start development server
npm run build    # Production build
npm run start    # Start production server
```

No test runner or linter is configured. Type-check with `npx tsc --noEmit`.

## Architecture

**Stack:** Next.js 15 (App Router) + React 19 + Tailwind CSS v4 + TypeScript. No backend is connected yet — all data comes from `lib/mock-data.ts`.

**Route structure:**
- `/login` — role-oriented sign-in (outside the dashboard shell)
- `/(dashboard)/*` — all business pages wrapped in `AppShell` via `app/(dashboard)/layout.tsx`

**Key directories:**
- `app/(dashboard)/` — one folder per section (`policies/`, `batteries/`, `organizations/`, etc.), each with an `index` page and optional sub-pages (e.g. `policies/vehicles/`)
- `components/features/` — one `*-view.tsx` per section; these are the main page components rendered by the route pages
- `components/layouts/app-shell.tsx` — collapsible sidebar + top bar shared by all dashboard routes; navigation items are driven by `lib/mock-data.ts → navigationItems`
- `components/ui/` — shared primitives: `Button`, `Badge`, `Panel`, `Table`, `DialogFrame`
- `lib/mock-data.ts` — all fixture data (navigation, KPIs, policy records, vehicle records, battery alerts, service packages, org records, account records)
- `types/index.ts` — shared TypeScript types (`NavigationItem`, `MetricCard`, etc.)
- `design-system/battery-insurance-system/` — design spec: `MASTER.md` for global rules, `pages/*.md` for per-page overrides

## Design System

**CSS custom properties** (defined in `app/globals.css`) are the canonical color tokens — use these, not hardcoded hex:
- `--navy` / `--navy-soft` — primary brand blue
- `--primary` / `--primary-deep` — gold accent
- `--positive` / `--warning` / `--danger` — semantic data tones
- `--foreground` / `--muted` / `--muted-strong` — text hierarchy
- `--line` — border color
- `--panel` / `--panel-strong` — frosted-glass surface backgrounds
- `--radius` — base border-radius (1.25rem)

**Global utility classes** (in `globals.css`): `.panel-surface` (frosted glass with shadow), `.panel-grid`, `.data-dot`.

**Typography:** IBM Plex Sans via Google Fonts, loaded in `app/layout.tsx`.

**Design rules from `design-system/MASTER.md`:**
- No emojis as icons — use SVG icons (Lucide/Heroicons)
- All clickable elements must have `cursor-pointer`
- Hover states require smooth transitions (150–300ms)
- Respect `prefers-reduced-motion` (already handled in `globals.css`)
- Per-page override files in `design-system/pages/` take precedence over `MASTER.md`

## shadcn/ui

The project is configured for shadcn (`components.json`). Path aliases: `@/components/ui`, `@/lib/utils`, `@/hooks`. The `cn()` helper from `@/lib/utils` is used throughout for conditional class merging.
