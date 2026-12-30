import { tr } from "./lang";
import { ROUTES } from "./routes";
import type { AreaId } from "./types";

/** With a student driver, each rider pays this share of the fare they would pay alone. */
export const RIDER_SHARE = 0.5;
/** Riders in a student's car, and people in a shared taxi. */
export const MAX_RIDERS = 3;
export const MAX_TAXI = 4;

/** The smallest step is 5 qirsh. Rounding up means that the shares always cover the total. */
const up = (jd: number) => Math.ceil(Math.round(jd * 1000) / 50) * 0.05;
const clean = (jd: number) => Math.round(jd * 100) / 100;

/**
 * The usual one-way fare from an area to the university. This is an ESTIMATE made by the team
 * (1 JD to start and 0.25 JD for each km), not a price from any taxi app. The student can change it.
 */
export const usualFare = (area: AreaId) => Math.round((1 + 0.25 * ROUTES[area].km) * 4) / 4;

/** Example: 5 JD each and 3 riders. 15 in total, half is 7.5 for the driver, so 2.5 from each rider. */
export function studentCar(fare: number, riders: number) {
  const each = clean(up(fare * RIDER_SHARE));
  return { alone: fare * riders, each, driver: clean(each * riders), saved: clean(fare - each) };
}

/** One licensed taxi, one fare, split between everyone in it. Alone, you pay the whole fare. */
export function sharedTaxi(fare: number, people: number) {
  const each = people < 2 ? fare : clean(up(fare / people));
  return { each, saved: clean(fare - each) };
}

/** 2.5 becomes "2.50 دينار" or "2.50 JD". */
export const jd = (n: number) => tr(`${n.toFixed(2)} دينار`, `${n.toFixed(2)} JD`);
