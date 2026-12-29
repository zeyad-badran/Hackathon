# عطريقك (3aTareeqak)

Mobile-first Arabic web app that matches university students by area and class schedule. Hackathon demo: judging is on 30 Dec 2026.

Read `docs/project-brief.md` before writing code. It is the source of truth.

## Stack

- Next.js (App Router), TypeScript, Tailwind CSS. One app, npm.
- No database in version 1 (brief, section 9).
- The app must run on Replit: listen on `0.0.0.0` and use the `PORT` environment variable.

## Brand

- Files are in `public/brand/`. Use `logo-mark.svg` in the header and `app-icon.svg` for the app icon. Do not redraw the logo.
- Colors: ink `#231942`, violet `#6A3FD1`, lime `#C6F135`, light violet for dark backgrounds `#A98BFF`, page background `#F8F6FB`. They are set in `src/app/globals.css`.
- Lime is an accent. Never put white text on it, and never use it for text on white.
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
- Send a photo of a university card to Gemini or to any server. The card is read on the device in `src/lib/readCard.ts`, and the photo and the number are never saved.
- Say that the card check proves someone is a student. It is a first check.
- Present demo students as real users.
- Add payments, prices or fare sharing, live GPS tracking or student-to-student chat.

## Character

- His name is عين. He is the letter ع with a road for a body. The pictures are in `public/ain/`, and `src/components/Ain.tsx` shows them.
- Each moment has its own picture: hello (main look, graduation cap), assistant and thinking (sunglasses and headphones, always on lime), card, reading, schedule, loading, waiting, match, empty, guide (meeting point), driver (the ride), code, done, sorry, nashmi (shemagh).
- Do not use one picture for a different moment, and do not add a second character.
- When you add a picture, add its name to `AinPose` and to the list in `public/sw.js`.

## Web and app

- One Next.js app is both. Phones get bottom tabs, screens from 1024 px get a side menu (`Screen` in `src/components/ui.tsx`). Check every change at 390 px and 1440 px.
- It installs from the browser: `src/app/manifest.ts`, `public/sw.js`, `src/components/Pwa.tsx`. The demo and the 3D ride must work offline after the first visit. When a file in `public/` changes, raise the number in `CACHE` in `public/sw.js`.
- Order for a new student: setup, card, schedule, home. `Screen` guards it.
- `/demo` opens the ready-made demo, `/qr` shows its QR code, `/impact` is the university dashboard with demo data.

## Map

- The 3D ride is `src/components/RideMap.tsx`, with the look in `public/map-style.json` and real routes in `src/lib/routes.ts`.
- It is a simulation. Never show a real student's position, and never start a route at a home.
- Keep the OpenStreetMap credit visible. The ride must keep working when street tiles do not load.
