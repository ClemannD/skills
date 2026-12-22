---
name: ui-variant-prototype
description: Scaffold temporary multi-layout UI prototypes with persisted variant switching and a floating preview toggle. Use when comparing 2–5 design options for a component, the user asks to try alternatives before picking one, or when building A/B-style layout previews in React apps.
---

# UI Variant Prototype

Build 2–5 layout options for one component, switch between them in the running app, then collapse to
the one the user picks. Use it for presentational choices: spacing, typography, tile or inline, icon
treatment. Don't use it for API design, routing, or long-lived feature flags.

Follow the app's own component library, styling, state library, and file conventions. Don't add a
state library for this.

## File layout

Colocate under the folder that owns the feature:

```
feature-name/
├── feature-name.tsx                  # reads the chosen variant and renders it
├── feature-name-data.ts              # shared data hook and formatting, no layout
├── feature-name-preview.state.ts     # variant union, persisted state, labels (.tsx if it renders a provider)
├── feature-name-preview-toggle.tsx   # floating switcher
├── feature-name-shared.tsx           # optional: icons, formatters, empty states
└── variants/
    └── feature-name-tiles.tsx        # one per option, named for what it looks like
```

Name entry files explicitly. No `index.ts` barrels.

## Data and variants

- `feature-name-data.ts` does the fetching, context reads, and formatting, and returns one stable
  shape that every variant takes as props.
- Variants are layout and markup only. Make them clearly different, not small tweaks of each other.
- At most 5 options. For more, do a second round.

## Preview state

- The choice must survive a reload, so persist it (`atomWithStorage`, Zustand `persist`, or
  `localStorage`).
- The toggle and the feature are separate components, so they must share the state through a store or
  a context provider. A bare `useState` hook gives each its own copy, and switching does nothing.
- Under SSR, start from the default and read `localStorage` after mount. Reading it during render
  causes a hydration mismatch. Ignore a stored value that is no longer a variant.
- Storage key: `{app}:{area}-{feature}-preview-variant-v{N}`. Bump `N` when the variants change.
- In the Next.js App Router, the preview files need `'use client'`.

## Toggle

- Mount it once on the page, beside the feature and inside any provider the state needs. Fix it to a
  corner, with one button per variant, `aria-pressed` on the active one, and a label on the region.
- With Tailwind, write class names out in full. It can't generate `grid-cols-${n}`.

## When the user picks a variant

1. Move the winner's markup into `feature-name.tsx`. Keep `feature-name-data.ts` if it still
   separates data from UI.
2. Delete the preview state, the toggle, its mount on the page, and the other variants. Delete the
   shared file and flatten the folder if they're no longer needed.
3. Run the typecheck and search for leftovers (`preview-toggle`, `preview-variant`).

Don't leave the toggle or its stored state in production unless the user asks for it.
