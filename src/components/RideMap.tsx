"use client";
import { tr } from "@/lib/lang";
import "maplibre-gl/dist/maplibre-gl.css";
import { Maximize2, Navigation } from "lucide-react";
import type { GeoJSONSource, Map as MapT, Marker as MarkerT } from "maplibre-gl";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLang } from "@/components/Lang";
import { box, track, turn } from "@/lib/geo";
import { labelMap } from "@/lib/mapLabels";
import { ROUTES, type LngLat } from "@/lib/routes";
import type { AreaId } from "@/lib/types";

/** The driver reaches the meeting point after this share of the route. */
export const MEET_AT = 0.16;
/** The middle of the university buildings. */
const CAMPUS: LngLat = [35.9005, 32.0405];
/** Where a taxi picks someone up, as a share of the route. */
export type Stop = { at: number; label: string; in: boolean };
export type Leg = { from: number; to: number; ms: number };

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const lineOf = (c: LngLat[]) => ({ type: "Feature" as const, properties: {}, geometry: { type: "LineString" as const, coordinates: c } });

function pin(text: string, kind: "sun" | "white") {
  const el = document.createElement("div");
  el.className = `map-pin map-pin-${kind}`;
  const label = document.createElement("span");
  label.textContent = text;
  el.append(label, document.createElement("i"));
  return el;
}

/** A small 3D car made of boxes. It keeps the same size on screen at every zoom. */
function car(c: LngLat, dir: number, zoom: number, taxi = false) {
  const paint = taxi ? "#ffd166" : "#c6f135";
  const metersPerPixel = (78271.5 * Math.cos((c[1] * Math.PI) / 180)) / 2 ** zoom;
  const k = Math.max(1, (metersPerPixel * 58) / 4.4);
  const part = (color: string, f: number, b: number, half: number, base: number, top: number, side = 0) => ({
    type: "Feature" as const,
    properties: { color, base: base * k, top: top * k },
    geometry: { type: "Polygon" as const, coordinates: [box(c, dir, f * k, b * k, half * k, side * k)] },
  });
  return {
    type: "FeatureCollection" as const,
    features: [
      ...[1.35, -1.35].flatMap((x) => [-0.88, 0.88].map((y) => part("#100c1c", x + 0.38, x - 0.38, 0.16, 0, 0.6, y))),
      part(paint, 2.2, -2.2, 0.92, 0.25, 0.85),
      part("#100c1c", 0.95, -1.5, 0.8, 0.85, 1.32),
      part(paint, 0.62, -1.25, 0.74, 1.32, 1.46),
      ...(taxi ? [part("#ffffff", -0.1, -0.55, 0.42, 1.46, 1.84)] : []),
      part("#ffffff", 2.26, 2.05, 0.2, 0.45, 0.7, -0.62), part("#ffffff", 2.26, 2.05, 0.2, 0.45, 0.7, 0.62),
      part("#e5482d", -2.05, -2.26, 0.2, 0.5, 0.72, -0.62), part("#e5482d", -2.05, -2.26, 0.2, 0.5, 0.72, 0.62),
    ],
  };
}

export default function RideMap({ area, leg, follow, meetLabel = "", stops, onProgress, onReady, onFail }: {
  area: AreaId; leg: Leg; follow: boolean; meetLabel?: string; /** A taxi with a stop for each student, in place of one meeting point. */ stops?: Stop[]; onProgress?: (f: number) => void; onReady?: () => void; onFail: () => void;
}) {
  const holder = useRef<HTMLDivElement>(null);
  const map = useRef<MapT | null>(null);
  const meet = useRef<MarkerT | null>(null);
  const campus = useRef<MarkerT | null>(null);
  const riders = useRef<MarkerT[]>([]);
  const taxi = !!stops;
  const { lang } = useLang();
  const [ready, setReady] = useState(false);
  const [noStreets, setNoStreets] = useState(false);
  const [wide, setWide] = useState(false);
  const { path, km } = ROUTES[area];
  const t = useMemo(() => track(path), [path]);
  // Kept outside the effect, so changing the camera does not restart the drive.
  const drive = useRef({ key: "", start: 0 });
  const progress = useRef(onProgress);
  useEffect(() => { progress.current = onProgress; });
  const loaded = useRef(onReady);
  useEffect(() => { loaded.current = onReady; });
  const failed = useRef(onFail);
  useEffect(() => { failed.current = onFail; });

  const fit = (m: MapT, ms: number) => {
    const lng = path.map((p) => p[0]), lat = path.map((p) => p[1]);
    m.fitBounds([[Math.min(...lng), Math.min(...lat)], [Math.max(...lng), Math.max(...lat)]], { padding: { top: 90, bottom: 60, left: 50, right: 50 }, pitch: 48, bearing: -18, duration: reduced() ? 0 : ms });
  };

  useEffect(() => {
    let dead = false;
    let m: MapT | undefined;
    import("maplibre-gl").then((gl) => {
      if (dead || !holder.current) return;
      gl.setWorkerUrl("/map/maplibre-gl-worker.mjs");
      m = new gl.Map({
        container: holder.current, style: "/map-style.json", center: t.point(0.5), zoom: 13, pitch: 48, maxPitch: 70,
        attributionControl: { compact: true }, cooperativeGestures: false, canvasContextAttributes: { antialias: true },
      });
      map.current = m;
      let tiles = false;
      m.on("sourcedata", (e) => { if (e.sourceId === "omt" && e.tile) { tiles = true; setNoStreets(false); } });
      // The route and the car still work when the street tiles cannot load.
      m.on("error", (e) => { if (!tiles && (e as { sourceId?: string }).sourceId === "omt") setNoStreets(true); });
      // "style.load" does not wait for the street tiles, so the ride starts even offline.
      m.once("style.load", () => {
        if (dead || !m) return;
        labelMap(m);
        const roads = m.getLayer("buildings") ? "buildings" : undefined;
        m.addSource("route", { type: "geojson", data: lineOf(path) });
        m.addSource("done", { type: "geojson", data: lineOf([path[0], path[0]]) });
        const round = { "line-cap": "round", "line-join": "round" } as const;
        m.addLayer({ id: "route-glow", type: "line", source: "route", layout: round, paint: { "line-color": "#a98bff", "line-width": 22, "line-opacity": 0.22, "line-blur": 8 } }, roads);
        m.addLayer({ id: "route", type: "line", source: "route", layout: round, paint: { "line-color": "#a98bff", "line-width": 9 } }, roads);
        m.addLayer({ id: "done", type: "line", source: "done", layout: round, paint: { "line-color": "#c6f135", "line-width": 9 } }, roads);
        m.addSource("car", { type: "geojson", data: car(path[0], t.heading(0), m.getZoom(), taxi) });
        m.addLayer({ id: "car", type: "fill-extrusion", source: "car", paint: { "fill-extrusion-color": ["get", "color"], "fill-extrusion-base": ["get", "base"], "fill-extrusion-height": ["get", "top"], "fill-extrusion-vertical-gradient": false } });
        if (stops) riders.current = stops.map((x, i) => new gl.Marker({ element: pin(x.label, i ? "white" : "sun"), anchor: "bottom" }).setLngLat(t.point(x.at)).addTo(m!));
        else meet.current = new gl.Marker({ element: pin(tr("نقطة اللقاء", "Meeting point"), "sun"), anchor: "bottom" }).setLngLat(t.point(MEET_AT)).addTo(m);
        campus.current = new gl.Marker({ element: pin(tr("الجامعة", "Campus"), "white"), anchor: "bottom" }).setLngLat(path[path.length - 1]).addTo(m);
        fit(m, 0);
        setReady(true);
        loaded.current?.();
      });
    }).catch(() => failed.current());
    return () => { dead = true; m?.remove(); map.current = null; };
    // The map is built once for each area.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [area]);

  useEffect(() => { meet.current?.getElement().setAttribute("title", meetLabel); }, [meetLabel, ready]);
  // A student who got in is no longer at the stop.
  const here = stops?.map((x) => `${x.in ? "in" : "out"}:${x.label}`).join("|");
  useEffect(() => { stops?.forEach((x, i) => { const el = riders.current[i]?.getElement(); if (!el) return; el.querySelector("span")!.textContent = x.label; el.style.display = x.in ? "none" : ""; }); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [here, ready]);
  // A language switch changes the pins and does not restart the ride.
  useEffect(() => {
    const name = (m: MarkerT | null, text: string) => { const s = m?.getElement().querySelector("span"); if (s) s.textContent = text; };
    name(meet.current, tr("نقطة اللقاء", "Meeting point"));
    name(campus.current, tr("الجامعة", "Campus"));
    if (ready && map.current) labelMap(map.current);
  }, [lang, ready]);

  useEffect(() => {
    const m = map.current;
    if (!ready || !m) return;
    const chase = follow && !wide && !reduced();
    const zoom = km < 5 ? 16.6 : km < 9 ? 15.9 : 14.6;
    let id = 0;
    let bearing = m.getBearing();
    let told = 0;
    const start = performance.now();
    const key = `${leg.from}-${leg.to}-${leg.ms}`;
    if (drive.current.key !== key) drive.current = { key, start };
    const driveStart = drive.current.start;
    const lift = { c: m.getCenter(), z: m.getZoom(), p: m.getPitch() };
    // At the end, the camera flies to the campus and circles it.
    const landed = leg.from === 1 && !reduced();
    if (landed) m.flyTo({ center: CAMPUS, zoom: 16.2, pitch: 60, bearing: m.getBearing() - 40, duration: 2600 });
    else if (!chase) fit(m, 900);
    const frame = (now: number) => {
      const raw = leg.ms ? Math.max(0, Math.min(1, (now - driveStart) / leg.ms)) : 1;
      const eased = reduced() ? 1 : raw * raw * (3 - 2 * raw);
      const f = leg.from + (leg.to - leg.from) * eased;
      const at = t.point(f), dir = t.heading(f);
      if (chase) {
        // The camera swoops down for the first moments, then stays behind the car.
        const s = Math.min(1, (now - start) / 1400), k = s * s * (3 - 2 * s);
        bearing = turn(bearing, dir, 0.045 + 0.02 * k);
        const ahead = t.point(Math.min(1, f + 55 / t.total));
        m.jumpTo({ center: [lift.c.lng + (ahead[0] - lift.c.lng) * k, lift.c.lat + (ahead[1] - lift.c.lat) * k], zoom: lift.z + (zoom - lift.z) * k, pitch: lift.p + (62 - lift.p) * k, bearing });
      }
      (m.getSource("car") as GeoJSONSource).setData(car(at, dir, m.getZoom(), taxi));
      (m.getSource("done") as GeoJSONSource).setData(lineOf(t.slice(0, Math.max(f, 0.0001))));
      if (now - told > 200 || raw === 1) { told = now; progress.current?.(f); }
      if (landed && now - start > 2700) m.setBearing(m.getBearing() + 0.09);
      // Keep going until the car stops and the camera settles.
      if (raw < 1 || now - start < (landed ? 45000 : 2200)) id = requestAnimationFrame(frame);
    };
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, leg.from, leg.to, leg.ms, follow, wide]);

  return (
    <div className="absolute inset-0 bg-ink">
      <div ref={holder} dir="ltr" className="h-full w-full" role="img" aria-label={tr(`خريطة الطريق للجامعة، حوالي ${km} كيلو`, `Map of the road to the university, about ${km} km`)} />
      {!ready && <p className="absolute inset-0 grid place-items-center text-white/75">{tr("عم نجهّز الخريطة...", "Preparing the map...")}</p>}
      {noStreets && <p className="absolute inset-x-4 bottom-9 rounded-xl bg-sun-soft px-3 py-2 text-center text-sm font-bold text-ink">{tr("الشوارع بدها إنترنت. الطريق والسيارة شغّالين.", "Streets need internet. The road and the car still work.")}</p>}
      {ready && follow && (
        <button onClick={() => setWide(!wide)} aria-label={wide ? tr("ارجع ورا السيارة", "Go back behind the car") : tr("شوف كل الطريق", "See the whole road")} className="absolute end-3 top-3 grid size-11 place-items-center rounded-full bg-white text-ink shadow-lg">
          {wide ? <Navigation size={20} /> : <Maximize2 size={20} />}
        </button>
      )}
    </div>
  );
}
