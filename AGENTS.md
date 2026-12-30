# Architecture rules
- Preserve the TanStack Start router and authenticated server-function middleware; the existing application owns sessions and deployment.
- Marketplace offerings share a typed listing entity, while orders, bookings, tenders, bids, verification, payments and shipments remain separate entities because their access and lifecycle rules differ.
- Marketplace mutations use authenticated server functions and database RLS with transactional workflow RPCs; financial confirmations must originate from an authorized provider, never UI actions.
- Reuse existing organizations, profiles, projects and procurement suppliers rather than duplicating account or supplier registries.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
