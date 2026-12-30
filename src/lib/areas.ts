import { tr } from "./lang";
import type { AreaId } from "./types";

export const AREA_NAMES: Record<AreaId, [ar: string, en: string]> = {
  shafa: ["شفا بدران", "Shafa Badran"],
  jubeiha: ["الجبيهة", "Jubeiha"],
  rashid: ["ضاحية الرشيد", "Dahiyat Al-Rasheed"],
  abunseir: ["أبو نصير", "Abu Nseir"],
  sweileh: ["صويلح", "Sweileh"],
  tabarbour: ["طبربور", "Tabarbour"],
  hashmi: ["الهاشمي", "Hashmi"],
  zarqa: ["الزرقاء", "Zarqa"],
};

/**
 * Neighbours and travel minutes are starting assumptions made by the team.
 * Check them with students before relying on them.
 */
export const AREAS: Record<AreaId, { name: string; near: AreaId[]; minutes: number }> = {
  shafa: { get name() { return tr(...AREA_NAMES.shafa); }, near: ["abunseir", "jubeiha"], minutes: 10 },
  jubeiha: { get name() { return tr(...AREA_NAMES.jubeiha); }, near: ["shafa", "rashid", "sweileh"], minutes: 15 },
  rashid: { get name() { return tr(...AREA_NAMES.rashid); }, near: ["jubeiha", "sweileh"], minutes: 20 },
  abunseir: { get name() { return tr(...AREA_NAMES.abunseir); }, near: ["shafa"], minutes: 15 },
  sweileh: { get name() { return tr(...AREA_NAMES.sweileh); }, near: ["jubeiha", "rashid"], minutes: 20 },
  tabarbour: { get name() { return tr(...AREA_NAMES.tabarbour); }, near: ["hashmi"], minutes: 25 },
  hashmi: { get name() { return tr(...AREA_NAMES.hashmi); }, near: ["tabarbour"], minutes: 35 },
  zarqa: { get name() { return tr(...AREA_NAMES.zarqa); }, near: [], minutes: 45 },
};

export const AREA_IDS = Object.keys(AREAS) as AreaId[];

/** Public places only. The app never asks for a home address. A trip keeps the Arabic text, and `placeName` shows it. */
export const MEETING_POINTS = [
  "أقرب موقف باص على الشارع الرئيسي",
  "محطة البنزين الأقرب",
  "مدخل المنطقة الرئيسي",
  "قدام السوبرماركت الأقرب",
];
const PLACES_EN = [
  "The nearest bus stop on the main road",
  "The nearest petrol station",
  "The main entrance to the area",
  "In front of the nearest supermarket",
];
export const placeName = (p: string) => tr(p, PLACES_EN[MEETING_POINTS.indexOf(p)] ?? p);
