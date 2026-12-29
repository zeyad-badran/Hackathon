# Research: what ride apps do, and what we took

Checked on 29 Dec 2026 from public pages. We did not install the apps, so this covers what they publish, not everything they do.

| App | What it does | What we built from it |
|---|---|---|
| [BlaBlaCar Daily](https://apps.apple.com/fr/app/blablacar-daily-covoiturage/id1225543288) (France) | Weekly times for each day, requests to several drivers at once, suggested meeting points | Weekly plan, "ask the best three", public meeting points |
| [5LA](https://apps.apple.com/us/app/5la/id6759740729) (Oman, students) | Class schedule import, women-only rides, PIN at pickup, trip link for a parent, free between students | Schedule photo, same-gender option, PIN, "طمّن أهلك" |
| [Uber](https://www.uber.com/en-FR/ride/safety) | 4-digit PIN so you enter the right car, trip sharing, phone numbers hidden | PIN before the trip starts, contact only after both accept |
| [Quick Ride](https://blog.quickride.in/?p=1747) (India) | Work email check, repeating rides, route match percentage | Match percentage, weekly repeat. Email check is planned |
| [sRide](https://apps.apple.com/in/app/sride-carpool-taxipool/id921249819) (India) | Verified co-riders, filters | Day and area filters |
| [Yalla Jam3a](https://apps.apple.com/us/app/yallajam3a/id6670524512) (Jordan, students) | Paid single or shared rides to university | We do not handle money |

## Problems users report

- **Late cancellations.** An sRide driver describes people cancelling 15 to 30 minutes before the ride. We keep backups for each day.
- **Traffic.** A BlaBlaCar Daily user says pickup times ignore rush hour. We add 20 minutes.
- **Price.** A Yalla Jam3a reviewer says it costs about the same as a private taxi app. One review is weak evidence, so do not build the pitch on it.

## Why commuter carpooling is hard

- Waze Carpool [closed in 2022](https://techcrunch.com/2022/08/26/googles-waze-shutting-down-its-carpool-service/) after commuting changed with COVID.
- Lyft's carpool trial [stopped](https://techcrunch.com/2016/08/19/lyft-pauses-carpool-service) because too few drivers joined.

So drivers are our biggest risk. We start with one university and a few neighbouring areas, where matches are easier to find.

## What we can honestly say is different

Schedule import and student-only rides already exist (5LA), and so do student rides in Jordan (Yalla Jam3a). Our angle is the combination: one schedule photo, a match for every day of the week with a percentage we can explain, backups for cancellations, and an assistant that understands Jordanian Arabic. We found no app in Jordan that offers all of these, but our search was short.
