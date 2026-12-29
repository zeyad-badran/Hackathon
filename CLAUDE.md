# عطريقك (3aTareeqak)

Mobile-first Arabic web app that matches university students by area and class schedule. Hackathon demo: judging is on 30 Dec 2026.

Read `docs/project-brief.md` before writing code. It is the source of truth.

## Stack

- Next.js (App Router), TypeScript, Tailwind CSS. One app, npm.
- No database in version 1 (brief, section 9).
- The app must run on Replit: listen on `0.0.0.0` and use the `PORT` environment variable.

## Brand

- Files are in `public/brand/`. Use `logo-mark.svg` in the header and `app-icon.svg` for the app icon. Do not redraw the logo.
- Colors: ink `#12302B`, green `#0F8A6C`, yellow `#FFBE1A`, light green for dark backgrounds `#2FC39C`, page background `#F6F8F5`.
- Yellow is an accent. Never put white text on it.
- Font: Almarai. Right to left everywhere.

## How to work

- Build one step of the brief's build order at a time. After each step, run the tests and the build, say how to see the result, then stop and wait for approval.
- Keep the demo path working at all times. Commit after each approved step.
- Interface text is simple Jordanian Arabic. Code and comments are English.
- Matching is plain code and never uses the AI.
- Before using the Gemini API, check the current official docs for the SDK and a model with a free tier that accepts images. Keep the model name in `GEMINI_MODEL`.

## Never

- Commit keys. Use `.env.local` on the laptop and Secrets on Replit.
- Show a surname, address or university number.
- Present demo students as real users.
- Add payments, live GPS tracking or student-to-student chat.

## Map

- The 3D ride is `src/components/RideMap.tsx`, with the look in `public/map-style.json` and real routes in `src/lib/routes.ts`.
- It is a simulation. Never show a real student's position, and never start a route at a home.
- Keep the OpenStreetMap credit visible. The ride must keep working when street tiles do not load.
