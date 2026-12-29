# عطريقك (3aTareeqak)

![logo](public/brand/logo-full.png)

Matches ASU students who share the same area and class times. Built for ASUnite 2026, MobilityTech track.

## Run it

```
npm install
npm run dev
```

Open http://localhost:3000. For photo reading and the AI assistant, copy `.env.example` to `.env.local` and add a Gemini key.

`npm test` checks the matching rules. `npm run build` makes the production version.

## What is real and what is simulated

| Real | Simulated |
|---|---|
| Schedule reading, matching, percentages, weekly plan, assistant | The 40 students, their replies, the trip progress on the 3D map, university verification |

Map data © OpenStreetMap contributors, tiles by OpenFreeMap, routes by OSRM.

- [Project brief](docs/project-brief.md)
- [Research](docs/research.md)
- [Workflow (PDF)](docs/3atareeqak-workflow.pdf)
