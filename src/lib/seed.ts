import { tr } from "./lang";
import type { AreaId, ClassItem, Student, Week } from "./types";

// 40 fictional students. They exist only so the demo has someone to match with.
const F = ["سارة", "لين", "رهف", "تالا", "جنى", "مريم", "نور", "دانا", "هبة", "رند", "سلمى", "آية", "فرح", "ديما", "ليان", "رغد", "بتول", "شهد", "زينة", "هلا"];
const M = ["أحمد", "عمر", "يزن", "خالد", "ليث", "محمود", "زيد", "رامي", "سيف", "كرم", "فارس", "مالك", "أنس", "طارق", "باسل", "حمزة", "قيس", "ناصر", "جواد", "وسام"];
const F_EN = ["Sara", "Leen", "Rahaf", "Tala", "Jana", "Mariam", "Nour", "Dana", "Hiba", "Rand", "Salma", "Aya", "Farah", "Dima", "Layan", "Raghad", "Batool", "Shahd", "Zeina", "Hala"];
const M_EN = ["Ahmad", "Omar", "Yazan", "Khaled", "Laith", "Mahmoud", "Zaid", "Rami", "Saif", "Karam", "Faris", "Malek", "Anas", "Tareq", "Basel", "Hamzeh", "Qais", "Nasser", "Jawad", "Wissam"];
const AREA: AreaId[] = ["shafa", "jubeiha", "shafa", "rashid", "jubeiha", "abunseir", "shafa", "tabarbour", "shafa", "jubeiha", "rashid", "sweileh", "shafa", "abunseir", "hashmi", "jubeiha", "shafa", "rashid", "zarqa", "shafa"];
const A: [string, string][] = [["08:00", "13:00"], ["09:30", "14:00"], ["08:30", "13:30"], ["11:00", "16:00"], ["09:00", "14:30"], ["08:00", "12:30"], ["10:00", "15:00"]];
const B: [string, string][] = [["09:30", "14:00"], ["08:00", "13:30"], ["10:00", "14:30"], ["09:00", "13:00"], ["11:30", "16:30"]];

export const SEED: Student[] = Array.from({ length: 40 }, (_, i) => {
  const [as, ae] = A[i % A.length];
  const [bs, be] = B[i % B.length];
  const week: Week = {};
  if (i % 9 !== 8) { week.sun = { start: as, end: ae }; week.tue = { start: as, end: ae }; week.thu = { start: as, end: ae }; }
  if (i % 7 !== 6) { week.mon = { start: bs, end: be }; week.wed = { start: bs, end: be }; }
  return {
    id: `demo-${String(i + 1).padStart(2, "0")}`,
    get name() { const k = i >> 1; return i % 2 ? tr(M[k], M_EN[k]) : tr(F[k], F_EN[k]); },
    gender: i % 2 ? "m" : "f",
    area: AREA[i % AREA.length],
    role: i % 3 === 0 ? "driver" : "rider",
    sameGenderOnly: i % 5 === 2,
    week,
    isDemo: true,
  };
});

/** The ready-made schedule used by "جرّب بجدول جاهز". */
export const DEMO_CLASSES: ClassItem[] = [
  { id: "d1", name: "برمجة 1", days: ["sun", "tue", "thu"], start: "08:30", end: "09:30" },
  { id: "d2", name: "تفاضل", days: ["sun", "tue", "thu"], start: "12:00", end: "13:00" },
  { id: "d3", name: "مهارات رقمية", days: ["mon", "wed"], start: "09:30", end: "11:00" },
  { id: "d4", name: "فيزياء", days: ["mon", "wed"], start: "12:30", end: "14:00" },
];

const COURSES = [["برمجة 1", "Programming 1"], ["تفاضل", "Calculus"], ["مهارات رقمية", "Digital Skills"], ["فيزياء", "Physics"]];
/** Shows the names that the app gave in the current language. A name from the student's own photo stays as it is. */
export function courseName(name: string) {
  const known = COURSES.find((c) => c.includes(name));
  const n = name.match(/^(?:مادة|Course) (\d+)$/)?.[1];
  return known ? tr(known[0], known[1]) : n ? tr(`مادة ${n}`, `Course ${n}`) : name;
}

const DEMO_ME = ["زيد", "Zaid"];
/** The student of the ready-made demo. A name that someone typed stays as it is. */
export const demoName = () => tr(DEMO_ME[0], DEMO_ME[1]);
export const isDemoName = (name: string) => DEMO_ME.includes(name);
