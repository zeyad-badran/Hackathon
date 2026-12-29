import type { LngLat } from "./routes";

const R = 6371000;
const rad = Math.PI / 180;

export function meters(a: LngLat, b: LngLat) {
  const x = (b[0] - a[0]) * rad * Math.cos(((a[1] + b[1]) / 2) * rad);
  const y = (b[1] - a[1]) * rad;
  return Math.hypot(x, y) * R;
}

/** Direction in degrees, clockwise from north. */
export function heading(a: LngLat, b: LngLat) {
  const x = (b[0] - a[0]) * Math.cos(((a[1] + b[1]) / 2) * rad);
  return (Math.atan2(x, b[1] - a[1]) / rad + 360) % 360;
}

/** Lets the code ask "where is the car at 40% of the way?". */
export function track(path: LngLat[]) {
  const at = [0];
  for (let i = 1; i < path.length; i++) at.push(at[i - 1] + meters(path[i - 1], path[i]));
  const total = at[at.length - 1];
  const point = (f: number): LngLat => {
    const d = Math.max(0, Math.min(1, f)) * total;
    let i = 1;
    while (i < at.length - 1 && at[i] < d) i++;
    const k = (d - at[i - 1]) / (at[i] - at[i - 1] || 1);
    return [path[i - 1][0] + (path[i][0] - path[i - 1][0]) * k, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * k];
  };
  return {
    total,
    point,
    /** Looks a few metres behind and ahead, so corners turn smoothly. */
    heading: (f: number, reach = 14) => heading(point(Math.max(0, f - reach / total)), point(Math.min(1, f + reach / total))),
    slice: (from: number, to: number): LngLat[] => [point(from), ...path.filter((_, i) => at[i] > from * total && at[i] < to * total), point(to)],
  };
}

/** A box around a centre, turned to face a direction. Sizes are in metres. */
export function box(c: LngLat, dir: number, front: number, back: number, half: number, shift = 0): LngLat[] {
  const s = Math.sin(dir * rad), k = Math.cos(dir * rad);
  const move = (along: number, side: number): LngLat => [
    c[0] + ((along * s + side * k) / (R * Math.cos(c[1] * rad))) / rad,
    c[1] + ((along * k - side * s) / R) / rad,
  ];
  const p = [move(front, shift - half), move(front, shift + half), move(back, shift + half), move(back, shift - half)];
  return [...p, p[0]];
}

export const turn = (from: number, to: number, k: number) => from + ((((to - from) % 360) + 540) % 360 - 180) * k;
