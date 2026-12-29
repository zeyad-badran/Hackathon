"use client";
import dynamic from "next/dynamic";
import { Ain } from "@/components/Ain";
import { Avatar, Btn, LinkBtn } from "@/components/ui";
import { tr } from "@/lib/lang";
import { pickupTime } from "@/lib/pickup";
import { student, tripsForDay, useStore } from "@/lib/store";
import { DAY_NAMES, fmt, nextDay } from "@/lib/time";
import { DAYS } from "@/lib/types";

const HomeMap = dynamic(() => import("@/components/HomeMap"), { ssr: false });

/** The next campus day and who comes along. */
export function useNextDay() {
  const s = useStore();
  const day = nextDay(DAYS.filter((d) => s.week[d]));
  const trip = day && tripsForDay(s.trips, day)[0];
  return { day, mate: trip && student(trip.studentId) };
}

/** The moving map. Before anyone accepts, it shows the best match. */
export function NextDayMap({ onFail }: { onFail: () => void }) {
  const s = useStore();
  const { mate } = useNextDay();
  const shown = mate || s.matches[0]?.student;
  if (!s.profile) return null;
  const { name, role, gender, area } = s.profile;
  return <HomeMap me={{ name, role, gender, area }} mate={shown && { name: shown.name, role: shown.role, gender: shown.gender, area: shown.area }} sure={!!mate} onFail={onFail} />;
}

/** The text and the button, on a dark background. My trips shows it too, while there is no trip. */
export function NextDayInfo() {
  const s = useStore();
  const { day, mate } = useNextDay();
  if (!day || !s.profile) return null;
  // Ask people who can really come on that day.
  const top3 = s.matches.filter((m) => m.goodDays.includes(day) && !s.trips.some((t) => t.studentId === m.student.id)).slice(0, 3);
  const waiting = s.trips.some((t) => t.status === "pending");
  return <>
    <p className="text-white/75">{tr("دوامك الجاي: ", "Your next campus day: ")}{DAY_NAMES[day]}</p>
    {mate ? <>
      <div className="mt-3 flex items-center gap-3"><Avatar name={mate.name} size={56} /><div className="grow"><b className="block text-2xl">{tr("مع ", "With ")}{mate.name}</b><span className="text-white/75">{tr("الطلعة ", "Leave at ")}{fmt(pickupTime(s.week[day]!.start, mate.week[day]?.start, s.profile.area))}</span></div><Ain pose="match" size={92} className="-my-3" /></div>
      <LinkBtn href={`/trip/${mate.id}?day=${day}`} kind="sun" className="mt-4">{tr("افتح المشوار", "Open trip")}</LinkBtn>
    </> : <>
      <b className="mt-1 block text-2xl leading-9">{tr("من ", "")}{fmt(s.week[day]!.start)}{tr(" لـ ", " to ")}{fmt(s.week[day]!.end)}{tr("، ولسا ما في حدا معك", ", and nobody is with you yet")}</b>
      {waiting ? <div role="status" className="mt-4 flex items-center justify-center gap-3 rounded-2xl bg-white/10 px-3 py-1 font-bold"><Ain pose="waiting" size={72} />{tr("بنستنى الردود...", "Waiting for answers...")}</div>
        : top3.length > 0 ? <Btn kind="send" className="mt-4" onClick={() => top3.forEach((m) => s.ask(m.student.id, m.goodDays))}>{tr("اطلب من أحسن ", "Ask the best ")}{top3.length === 1 ? tr("زميل", "match") : top3.length === 2 ? tr("زميلين", "2 matches") : tr("3 زملاء", "3 matches")}</Btn>
        : <><p className="mt-1 text-white/75">{tr("ما في حدا قريب من وقتك هاليوم.", "Nobody is close to your time that day.")}</p><LinkBtn href="/matches" kind="sun" className="mt-4">{tr("شوف باقي الأيام", "See other days")}</LinkBtn></>}
    </>}
  </>;
}
