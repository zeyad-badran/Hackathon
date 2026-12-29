# Prompts for Claude Code

The app is already built. These prompts finish it. Send them one at a time and read the answer before the next one.

## 1. Get the new version

```
Save my work first: if there are uncommitted changes or local commits that are not on GitHub, put them on a branch called backup-local and tell me what is in it. Do not delete or merge it.
Then switch to main, pull the latest version, run npm install and start the app.
Read CLAUDE.md and docs/project-brief.md. Do not rebuild anything.
Tell me the address to open and show me in 5 lines how the app is organised.
```

## 2. Connect Gemini

Put the key in `.env.local` yourself first. Never paste it in a chat.

```
I put GEMINI_API_KEY in .env.local. Do not print it or read it out.
Check in the current official Gemini docs that the model in GEMINI_MODEL exists, has a free tier and accepts images. If not, suggest one that does.
Restart the app and test both features: reading a schedule photo at /schedule and the assistant at /assistant.
Use the picture I give you. My name and number are covered in it. Compare every day and time you got with the picture and list the mistakes.
Fix the prompt in src/app/api/schedule/route.ts only if you find real mistakes.
```

## 3. Check the 3D map with the real streets

```
Open the 3D ride for شفا بدران and then for الجبيهة at 390 px and at 1440 px, and take screenshots.
Check: streets and buildings appear, street names are readable, the car stays on the road, and nothing covers the label or the buttons.
Fix only what you can see is wrong, in public/map-style.json or src/components/RideMap.tsx. Keep the OpenStreetMap credit.
```

## 4. Fit the card check to the real ASU card

```
This is what is written on the ASU card, line by line, with a made-up name and number: [write it here].
Add it as a test in tests/logic.test.ts and make checkCard in src/lib/card.ts accept it.
Keep rejecting: another person's name, another university, and an expired card. Never send a card photo to any server.
```

## 5. Use real meeting points

```
Replace MEETING_POINTS in src/lib/areas.ts with 2 or 3 public places for each area, and update every screen that uses them.
Use exactly these places: [write your list, for example شفا بدران: ...].
Do not add places I did not write.
```

## 6. Get ready for Replit

```
Check that the app can be published on Replit: npm run build works, npm start listens on 0.0.0.0 and uses PORT, and .replit runs the build before the start.
Check that no key is in the code or in the git history.
Give me the exact steps to import the repository, add GEMINI_API_KEY in Secrets and publish.
```

After publishing, open `/qr` on the published address and scan it with two phones.

## 7. Final check, then stop adding

```
We present tomorrow. Do not add features.
Run npm test, npm run typecheck and npm run build. Then go through the demo at 390 px and at 1440 px: open the page, جرّب بجدول جاهز, اطلب من أحسن 3, open the trip, watch the 3D ride to the end, the assistant, /impact and /qr.
Turn the internet off and repeat the demo.
Report only what is broken, with how to repeat it. Fix those, commit, and stop.
```
