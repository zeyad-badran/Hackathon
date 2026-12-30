---
description: Build one feature fast, from one sentence to working on screen
argument-hint: what the feature should do
---

Build this feature now: $ARGUMENTS

1. Check it against the rules in `CLAUDE.md` and `docs/project-brief.md`. If it breaks one, say so and stop. If something is unclear, choose the simplest version that works in the demo and state the choice. Ask only if a wrong guess would waste the work.
2. In three lines or less, say what the student will see and which files change. Then start without waiting.
3. Read only the files you need. Copy the patterns of the closest page, and reuse `src/components/ui.tsx` and `src/lib/store.tsx`.
4. For screens, load `ui-ux-pro-max`, and `taste-copywriting` for new Arabic text. For the map or 3D, load `3d-web-experience`, but stay with the installed `three` and `maplibre-gl`.
5. Build the smallest complete version: loading, empty and error states, right to left, 390 px and 1440 px, working offline if it is on the demo path.
6. If the request holds two or more parts that share no files, use `dispatching-parallel-agents` with `expert-nextjs-developer`, one agent for each part. Otherwise build it yourself.
7. Add a test for new logic in `src/lib`. Run `npm run typecheck`, `npm test` and `npm run build`, and fix what fails. If a file in `public/` changed, raise `CACHE` in `public/sw.js`.
8. Say how to see it, in one or two lines, then stop for approval. Commit only after approval.
