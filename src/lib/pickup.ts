import { AREAS } from "./areas";
import { toMin, toTime } from "./time";
import type { AreaId } from "./types";

/** Extra minutes for traffic and for walking from the gate to class. */
export const BUFFER_MIN = 20;

/** Leaves early enough for whichever of the two has the earlier class. */
export function pickupTime(mine: string, theirs: string | undefined, area: AreaId) {
  const first = theirs ? Math.min(toMin(mine), toMin(theirs)) : toMin(mine);
  return toTime(Math.floor((first - AREAS[area].minutes - BUFFER_MIN) / 5) * 5);
}
