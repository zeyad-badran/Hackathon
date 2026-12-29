import type { AreaId } from "./types";

/**
 * Neighbours and travel minutes are starting assumptions made by the team.
 * Check them with students before relying on them.
 */
export const AREAS: Record<AreaId, { name: string; near: AreaId[]; minutes: number }> = {
  shafa: { name: "شفا بدران", near: ["abunseir", "jubeiha"], minutes: 10 },
  jubeiha: { name: "الجبيهة", near: ["shafa", "rashid", "sweileh"], minutes: 15 },
  rashid: { name: "ضاحية الرشيد", near: ["jubeiha", "sweileh"], minutes: 20 },
  abunseir: { name: "أبو نصير", near: ["shafa"], minutes: 15 },
  sweileh: { name: "صويلح", near: ["jubeiha", "rashid"], minutes: 20 },
  tabarbour: { name: "طبربور", near: ["hashmi"], minutes: 25 },
  hashmi: { name: "الهاشمي", near: ["tabarbour"], minutes: 35 },
  zarqa: { name: "الزرقاء", near: [], minutes: 45 },
};

export const AREA_IDS = Object.keys(AREAS) as AreaId[];

/** Public places only. The app never asks for a home address. */
export const MEETING_POINTS = [
  "أقرب موقف باص على الشارع الرئيسي",
  "محطة البنزين الأقرب",
  "مدخل المنطقة الرئيسي",
  "قدام السوبرماركت الأقرب",
];
