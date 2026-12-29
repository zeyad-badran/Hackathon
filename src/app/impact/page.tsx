"use client";
import { tr } from "@/lib/lang";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LangButton, useLang } from "@/components/Lang";
import { DemoTag } from "@/components/ui";
import { AREAS } from "@/lib/areas";
import { ASSUMED_WAIT, HOURS, impact } from "@/lib/impact";
import { SEED } from "@/lib/seed";

export default function Impact() {
  useLang();
  const r = impact(SEED);
  const most = Math.max(...r.areas.map((a) => a.riders));
  const gaps = r.table.flatMap((t) => t.cells.map((c, i) => ({ area: t.area, hour: HOURS[i], alone: c.alone }))).sort((a, b) => b.alone - a.alone);
  const facts = [[r.students, tr("طالب بالبيانات", "students in the data")], [tr(`${r.matched} من ${r.riders}`, `${r.matched} of ${r.riders}`), tr("راكب إله سائق مناسب", "riders with a matching driver")], [Math.round(r.minutes / 60), tr("ساعة انتظار ممكن تنوفر بالأسبوع", "hours of waiting that could be saved each week")]] as const;
  return (
    <main className="mx-auto max-w-md px-4 pb-16 lg:max-w-6xl lg:px-8">
      <header className="flex h-20 items-center gap-3"><Link href="/" aria-label={tr("رجوع", "Back")} className="grid size-11 place-items-center"><ArrowRight size={22} className="ltr:rotate-180" /></Link><h1 className="grow text-2xl font-extrabold">{tr("لوحة الجامعة", "University dashboard")}</h1><LangButton className="text-road hover:bg-road-soft" /></header>
      <DemoTag />
      <p className="mt-2 max-w-2xl text-lg">{tr("هيك ممكن الجامعة تشوف وين الطلاب بحاجة مواصلات ومتى، وتخطط للباصات. أعداد بس، بدون أسماء.", "This is how the university could see where and when students need transport, and plan its buses. Counts only, no names.")}</p>
      <dl className="mt-6 grid gap-3 lg:grid-cols-3 lg:gap-5">{facts.map(([n, t]) => <div key={t} className="flex flex-col-reverse justify-end rounded-3xl bg-ink p-5 text-white"><dt className="text-white/80">{t}</dt><dd className="text-4xl font-extrabold text-sun">{n}</dd></div>)}</dl>

      <div className="mt-8 grid gap-8 lg:grid-cols-2 lg:gap-10">
        <section><h2 className="text-xl font-extrabold">{tr("الركاب والسائقين حسب المنطقة", "Riders and drivers by area")}</h2>
          <ul className="mt-4 grid gap-3">{r.areas.map((a) => <li key={a.area} className="grid grid-cols-[6.5rem_1fr] items-center gap-3"><b className="text-sm">{AREAS[a.area].name}</b><div className="grid gap-0.5">
            <div className="flex items-center gap-2"><i className="h-4 rounded-e-[4px] bg-road" style={{ width: `${(a.riders / most) * 80}%` }} /><span className="text-sm">{a.riders}</span></div>
            <div className="flex items-center gap-2"><i className="h-4 rounded-e-[4px] bg-ink" style={{ width: `${(a.drivers / most) * 80}%` }} /><span className="text-sm">{a.drivers}</span></div></div></li>)}</ul>
          <p className="mt-4 flex gap-5 text-sm"><span className="flex items-center gap-2"><i className="size-3 rounded-sm bg-road" />{tr("ركاب", "Riders")}</span><span className="flex items-center gap-2"><i className="size-3 rounded-sm bg-ink" />{tr("سائقين", "Drivers")}</span></p>
        </section>
        <section><h2 className="text-xl font-extrabold">{tr("ركاب بدون سائق، يوم الأحد", "Riders without a driver on Sunday")}</h2><p className="text-sm text-muted">{tr("حسب المنطقة وساعة أول محاضرة. الرقم الثاني كل الركاب.", "By area and hour of the first class. The second number is all riders.")}</p>
          <table className="mt-4 w-full border-separate border-spacing-1 text-center"><thead><tr><th scope="col" className="text-start text-sm font-normal text-muted">{tr("المنطقة", "Area")}</th>{HOURS.map((h) => <th key={h} scope="col" className="text-sm font-normal text-muted">{h}:00</th>)}</tr></thead>
            <tbody>{r.table.map((t) => <tr key={t.area}><th scope="row" className="text-start text-sm">{AREAS[t.area].name}</th>{t.cells.map((c, i) => <td key={HOURS[i]} className={`h-11 rounded-lg text-sm ${!c.riders ? "bg-white text-muted" : c.alone ? "bg-sun font-extrabold" : "bg-road-soft text-road-dark"}`}>{c.riders ? tr(`${c.alone} من ${c.riders}`, `${c.alone} of ${c.riders}`) : "-"}</td>)}</tr>)}</tbody></table>
        </section>
      </div>
      {gaps[0].alone > 0 && <p className="mt-8 rounded-3xl bg-road-soft p-5 text-lg"><b>{tr("أكبر نقص:", "Biggest gap:")}</b> {AREAS[gaps[0].area].name}{tr(" الساعة ", " at ")}{gaps[0].hour}{tr(":00. هون الباص أو سائق جديد بفرق أكتر إشي.", ":00. A bus or a new driver would help most here.")}</p>}
      <p className="mt-6 text-sm text-muted">{tr("كل الأرقام من 40 طالب خيالي. ساعات الانتظار تقدير: ", "All numbers come from 40 fictional students. The waiting hours are an estimate: ")}{ASSUMED_WAIT}{tr(" دقيقة × أيام التوافق × مشوارين باليوم.", " minutes × shared days × 2 trips a day.")}</p>
    </main>
  );
}
