---
version: beta
name: Personal Training
description: >-
  This app's own brand layer over the Clawnify apps design system. The
  platform's DESIGN.md is the source of truth for everything not named here
  (white surfaces, ink text, the ink primary button, status and category
  roles, type scale, radii, edges, the shell and its 40px toolbar). This file
  only records what is specific to this app, so a later build keeps it.

colors:
  # The app's accent hue is Clawnify coral. It marks identity and location
  # (the app icon, the brand row glyph), never the primary button, which is ink.
  accent: "#DF3656"
  accent-hover: "#BD2C47"
  accent-tint: "#F9EDED"
  accent-text: "#892F3B"
  accent-dark: "#E4415D"
  accent-hover-dark: "#EF7D87"
  accent-tint-dark: "#3B1C1E"
  accent-text-dark: "#E6B6B8"
---

# Personal Training: brand layer

## What this app decides

- **Accent**: Clawnify coral, as above. Everything else (canvas, ink, the one
  ink action per screen, status badges, chips, cards edged by an inset ring,
  28px buttons at 8px corners) is the platform default and lives in
  `src/client/styles.css` as tokens. Change a value there, never in a
  component.
- **Shell**: the navigation is `<AppNav>` from `@clawnify/app/client`, drawn by
  the SDK when the app is opened directly and by the Clawnify dashboard when
  embedded. Every page opens with the 40px toolbar (`PageHeader` in
  `src/client/components/shared.tsx`): the title in 14px / 600 with its count,
  actions at the right. Lists with filters add one filter row under it.
- **Records**: clients, sessions, payments and workouts use status badges for
  state (active, scheduled, completed, paid, pending) and gray chips for facts
  (session type, payment method, muscle, equipment).
- **Exercise library**: a grid of white image cards, two up on a phone and four
  at desktop; the detail opens in a dialog.
