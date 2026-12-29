# عطريقك (3aTareeqak): Project Brief

Tagline: طريقي طريقك

Read this whole file before writing code. It is the source of truth for the project.

## 1. Context

- **What it is:** a mobile-first Arabic web app that matches university students who share the same area and class times, so they can travel together.
- **Competition:** ASUnite, Applied Science Private University (ASU), Amman. Track: MobilityTech.
- **Dates:** Day 1 is 29 Dec 2026 (build). Day 2 is 30 Dec 2026 (finish, judging).
- **Judging (100 points):** problem definition 20, solution quality 25, prototype and experience 30, impact and feasibility 15, presentation 10.
- **Goal:** one complete flow that works every time in a live demo. Fewer features, no broken ones.

## 2. The problem

Students lose time and miss classes because of transport. Others drive the same roads alone. Neither side has an easy way to find the other.

## 3. Survey evidence

41 ASU students answered on 29 Dec 2026 (count taken at 11:05). This is a small convenience sample, so write "of the 41 students we asked", never "ASU students".

| Finding | Result |
|---|---|
| Late or missed a class last month because of transport | 26 of 41 |
| Would share the ride with a verified student | 26 of 41 |
| Of those 26, would drive / would ride | 8 / 18 |
| Looked for someone to ride with and found no one | 8 of 41 |
| Live in Amman | 35 of 41 |

**How they travel:** bus or service 13, drive alone 12, taxi or app 10, driven by family 5, walk 1.

**What bothers them (multiple answers):** traffic 22, waiting 21, cost 7, evening return 7, parking 7, safety 2.

**What might stop them sharing (multiple answers):** keeping to the time 19, not knowing the person 15, prefer same gender 13, privacy 10, family would not agree 3.

## 4. Users

- **Main user, the rider:** students who come by bus, service, taxi or app (23 of 41). 17 of the 23 were late or missed a class last month.
- **Second user, the driver:** students who drive alone (12 of 41). 7 of the 12 would drive someone.
- **Not a target:** students driven by family. None of the 5 would share.

## 5. What the survey decided

| Barrier | Product answer |
|---|---|
| Keeping to the time | Match on class schedules, show the time gap for each day |
| Not knowing the person | Verified student badge, contact only after both sides accept |
| Prefer same gender | "نفس الجنس فقط" option, available to everyone |
| Privacy | Show the general area only, never an address; delete the schedule photo |

- Lead with **saving time**, not saving money.
- Start with areas near each other: Shafa Badran, Jubeiha, Dahiyat Al-Rashid, Abu Nseir.

## 6. User flow

1. **Welcome:** one line on what the app does, a "ابدأ" button and a "جرّب بجدول جاهز" button.
2. **Profile:** first name, gender, area (dropdown), role ("معي سيارة" or "بدي توصيلة"), and the "نفس الجنس فقط" switch.
3. **Schedule, without typing:** take a photo, choose a screenshot, or build it with taps (days, start time, length).
4. **Confirm:** a list of courses and the resulting week, edited with taps. Nothing continues until the user confirms.
5. **Matches:** the top 10, with day and area filters, each with first name, area, overall %, matching days, and the time gap for each day.
6. **Request:** "اطلب تواصل" sends a request. Contact details appear only after the other side accepts. In the demo, seeded students accept after 2 seconds, labelled "محاكاة". The home button asks the best three at once.
7. **Weekly plan:** the first accepted student covers a day, and the others are backups.
8. **Trip simulation:** a 3D map with a car driving the real route, public meeting point, departure time with a traffic buffer, PIN check, "طمّن أهلك" message, 911 button, and a late-cancellation case that offers the backup.

## 7. Schedule reading (AI)

Send the photo to a vision model and require JSON only:

```json
[{ "day": "Sun", "start": "09:30", "end": "14:00" }]
```

- `start` is the first class of the day and `end` is the last class.
- Use 24-hour times. Leave out days with no classes.
- If the photo is unreadable, return `[]` and ask the user for a clearer photo or manual entry. Never guess times.
- Delete the photo right after reading it.

## 8. Matching (plain code, not AI)

- Match a driver only with a rider.
- If either person turned on "نفس الجنس فقط", their genders must match.
- Area score: same area 1, neighbouring area 0.6, otherwise exclude.
- For each day the current user attends, score arrival and return separately:
  - gap up to 30 minutes: 1
  - gap up to 60 minutes: 0.6
  - gap up to 90 minutes: 0.3
  - larger gap: 0
- Day score is the average of arrival and return. It is 0 if the other student does not attend that day.
- **Match % = area score x average day score x 100**, rounded.
- Hide matches below 30%. If there are none, say so honestly and suggest changing the area or times.

Neighbouring areas (starting assumption, the team should check it):

- Shafa Badran: Abu Nseir, Jubeiha
- Jubeiha: Shafa Badran, Dahiyat Al-Rashid, Sweileh
- Dahiyat Al-Rashid: Jubeiha, Sweileh
- Tabarbour: Al-Hashmi

## 9. Data

Version 1 has no database. Keep the 40 demo students in one typed seed file and the current user's profile, schedule and requests in the browser. Put all reads and writes behind one data module, so a real database can replace it later. The shapes are:

- **students:** id, first_name, gender, area, role, same_gender_only, contact, is_demo
- **schedule_days:** student_id, day, start, end
- **requests:** id, from_student, to_student, status (pending, accepted, declined), created_at

Seed 40 fictional students across the areas above: about 14 drivers and 26 riders, mixed genders, realistic class times from 08:00 to 17:00. Label the results "بيانات تجريبية". Make sure the ready-made schedule always returns at least 3 good matches.

## 10. Design

- Arabic, right to left, written in simple Jordanian Arabic.
- Phone first, large buttons, one task per screen.
- Clear Arabic font such as Cairo or IBM Plex Sans Arabic.
- The match % and the matching days are the most prominent things on the results screen.
- Show loading, empty and error states.

## 11. Rules

- Do not move money inside the app, and do not build real student-to-student chat or live GPS tracking. A simulated chat is allowed after both sides accept: it is labelled as a simulation, stays on the device, and blocks long numbers. The map is a simulation of a route. The trip screen is a simulation and says so.
- Keep API keys on the server, in secrets.
- Every student passes a university card check before seeing anyone. The card is read on the student's device, and the photo and number are not kept. It is a first check: a photo cannot prove that a card is real. Confirming with the university is not built yet, so say that.
- Fare sharing is a main feature (section 16). The app calculates, and students pay each other. Carrying passengers for a fee through an app needs a licence from the LTRC, so a real launch needs its approval first.
- Never show an address, university number or surname.
- Never present seeded data as real users.

## 12. AI agent

A screen called "المساعد" where the student types in Jordanian Arabic, for example "بدي حدا من الجبيهة يوم الأحد الساعة 8".

The model may only use these tools, which run on the server:

- `find_matches(area, days, times, same_gender_only)`: runs the matching code from section 8
- `explain_match(student_id)`: returns the area and time gaps to explain in simple Arabic
- `draft_request(student_id)`: writes a short message, without sending it

Rules:

- The agent never sends a request. The student presses the button.
- It never invents students, times or percentages. It only repeats what the tools return.
- If it needs one missing detail, it asks one short question.

**Providers:** Gemini first. If it fails, times out after 12 seconds or hits its limit, use the backup provider (Replit AI, added later on Replit). If both fail, show a friendly message and offer manual entry. Put both behind one `ai` module so the rest of the app does not know which one answered.

## 13. Build order

1. Project setup, brand, seed data, matching code with tests, results screen
2. "جرّب بجدول جاهز" working from start to finish, with no AI
3. Profile screen and editable schedule table
4. Contact request flow
5. Photo reading with Gemini
6. AI agent and backup provider
7. Design polish, then testing on a real phone

## 14. Demo (about 2 minutes)

1. "Of the 41 students we asked, 26 were late or missed a class last month because of transport."
2. Photograph a sample schedule.
3. Confirm the times.
4. Show the matches: "لقينا زملاء من منطقتك وبنفس دوامك".
5. Send a request, then show it accepted.
6. Backup if the internet or the AI fails: "جرّب بجدول جاهز".

## 15. Added on 29 Dec 2026

| Feature | Why |
|---|---|
| University card check on the device | "Not knowing the person" (15 of 41) |
| Promise to be on time, with a waiting limit | "Keeping to the time" (19 of 41) |
| "ليش هالزميل؟": the gap on each day, in words and colour | Shows that the match is a clear rule, not a black box |
| Flexible time: 15, 30 or 60 minutes | Changes the limits of section 8 in proportion. 30 is the normal rule |
| Saved-time estimate: wait x shared days x 2 | Always marked as an estimate |
| Unsure times from the photo must be confirmed | The AI never guesses for the student |
| Report and block | Safety. In the demo the report stays on the device |
| Shared days in the phone's calendar | Weekly plan |
| University dashboard (`/impact`) | Impact. Demo data, counts only |
| QR code (`/qr`) that opens the demo | Judges try it on their phones |
| Website and installable app | One code base |

## 16. Sharing the fare (added on 29 Dec 2026 at the team's request)

**A student with a car.** Each rider pays half of the fare they would pay alone. The driver gets the sum as help with fuel or charging. Example from the team: the fare is 5 JD and 3 riders go together. 3 x 5 = 15, half is 7.50 for the driver, and each rider pays 2.50.

**No student with a car.** Up to 4 riders from the same area with close class times share one taxi. One of them orders it in a licensed app, and they split one fare. Example: 5 / 4 = 1.25 each. A student can also go alone and pays the usual fare. The simulated ride (`src/components/TaxiRide.tsx`) picks up each student at a public point of the area, never at a home, and shows the share getting smaller as each one gets in.

- The usual fare is an estimate (1 JD + 0.25 JD for each km). The student can change it.
- Shares are rounded up to 5 qirsh.
- Payment is between the students, by cash or CliQ. The app holds no money and takes no share.
