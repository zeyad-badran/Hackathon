"use client";
import "maplibre-gl/dist/maplibre-gl.css";
import type { GeoJSONSource, Map as MapT } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Traveller } from "@/components/Journey";
import { AREAS } from "@/lib/areas";
import { track } from "@/lib/geo";
import { ROUTES, type LngLat } from "@/lib/routes";
import type { AreaId, Role } from "@/lib/types";

type Person = { name: string; role: Role; area: AreaId };
const lines = (all: LngLat[][]) => ({ type: "FeatureCollection" as const, features: all.map((c) => ({ type: "Feature" as const, properties: {}, geometry: { type: "LineString" as const, coordinates: c } })) });
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** One trip of the light along the road, and how much of the road it covers. */
const LAP_MS = 5000, TAIL = 0.22;

const Figure = ({ role }: { role: Role }) => role === "driver"
  ? <svg viewBox="-52 -62 104 64" className="w-20 drop-shadow-lg"><Traveller role="driver" /></svg>
  : <svg viewBox="-26 -64 56 66" className="w-11 drop-shadow-lg"><Traveller role="rider" /></svg>;

/** You, your classmate and the road to campus. People stand at a public point of their area, never at a real position. */
export default function HomeMap({ me, mate, sure, onFail }: { me: Person; mate?: Person; /** The classmate has accepted. */ sure: boolean; onFail: () => void }) {
  const holder = useRef<HTMLDivElement>(null);
  const [spots, setSpots] = useState<{ mine: HTMLElement; theirs?: HTMLElement } | null>(null);
  const [noStreets, setNoStreets] = useState(false);
  const other = mate && mate.area !== me.area ? mate.area : null;
  const failed = useRef(onFail);
  useEffect(() => { failed.current = onFail; });

  useEffect(() => {
    let dead = false, id = 0, seen = true;
    let m: MapT | undefined;
    const paths = [me.area, ...(other ? [other] : [])].map((a) => ROUTES[a].path);
    const tracks = paths.map(track);
    const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    const all = paths.flat(), lng = all.map((p) => p[0]), lat = all.map((p) => p[1]);
    const fit = () => m?.fitBounds([[Math.min(...lng), Math.min(...lat)], [Math.max(...lng), Math.max(...lat)]], { padding: { top: 100, bottom: 50, left: 70, right: 70 }, pitch: 42, bearing: 0, duration: 0 });
    import("maplibre-gl").then((gl) => {
      if (dead || !holder.current) return;
      gl.setWorkerUrl("/map/maplibre-gl-worker.mjs");
      // Not draggable, so a finger on the map still scrolls the page.
      m = new gl.Map({ container: holder.current, style: "/map-style.json", center: tracks[0].point(0.5), zoom: 12, pitch: 42, interactive: false, attributionControl: { compact: false } });
      watch.observe(holder.current);
      let tiles = false;
      m.on("sourcedata", (e) => { if (e.sourceId === "omt" && e.tile) { tiles = true; setNoStreets(false); } });
      m.on("error", (e) => { if (!tiles && (e as { sourceId?: string }).sourceId === "omt") setNoStreets(true); });
      m.on("resize", fit);
      m.once("style.load", () => {
        if (dead || !m) return;
        const layout = { "line-cap": "round", "line-join": "round" } as const;
        const under = m.getLayer("buildings") ? "buildings" : undefined;
        m.addSource("roads", { type: "geojson", data: lines(paths) });
        m.addSource("light", { type: "geojson", data: lines([]) });
        m.addLayer({ id: "glow", type: "line", source: "roads", layout, paint: { "line-color": "#a98bff", "line-width": 22, "line-opacity": 0.22, "line-blur": 8 } }, under);
        m.addLayer({ id: "roads", type: "line", source: "roads", layout, paint: { "line-color": "#a98bff", "line-width": 8 } }, under);
        m.addLayer({ id: "light", type: "line", source: "light", layout, paint: { "line-color": "#c6f135", "line-width": 8 } }, under);
        const stand = (at: LngLat) => { const el = document.createElement("div"); new gl.Marker({ element: el, anchor: "bottom" }).setLngLat(at).addTo(m!); return el; };
        const campus = stand(paths[0][paths[0].length - 1]);
        campus.className = "map-pin map-pin-white";
        campus.innerHTML = "<span>الجامعة</span><i></i>";
        const mine = stand(paths[0][0]);
        setSpots({ mine, theirs: paths[1] ? stand(paths[1][0]) : undefined });
        fit();
        const light = m.getSource("light") as GeoJSONSource;
        if (still()) return;
        const start = performance.now();
        let last = 0;
        const frame = (now: number) => {
          id = requestAnimationFrame(frame);
          // About 30 frames a second, and nothing while the map is off screen.
          if (!seen || now - last < 32) return;
          last = now;
          const f = (((now - start) % LAP_MS) / LAP_MS) * (1 + TAIL);
          light.setData(lines(tracks.map((t) => t.slice(Math.max(0, f - TAIL), Math.min(1, Math.max(f, 0.0001))))));
        };
        id = requestAnimationFrame(frame);
      });
    }).catch(() => failed.current());
    return () => { dead = true; cancelAnimationFrame(id); watch.disconnect(); setSpots(null); m?.remove(); };
  }, [me.area, other]);

  const label = (text: string, color: string) => <span dir="rtl" className={`relative z-10 whitespace-nowrap rounded-xl px-2.5 py-0.5 text-sm font-extrabold text-ink shadow-lg ${color}`}>{text}</span>;
  return (
    <div className="absolute inset-0">
      <div ref={holder} dir="ltr" className="h-full w-full" role="img" aria-label={`خريطة تقريبية من ${AREAS[me.area].name} للجامعة، حوالي ${ROUTES[me.area].km} كيلو${mate ? `، ${sure ? "مع" : "وممكن مع"} ${mate.name} من ${AREAS[mate.area].name}` : ""}`} />
      {!spots && <p className="absolute inset-0 grid place-items-center text-white/75">عم نجهّز الخريطة...</p>}
      {spots && createPortal(
        <div className="home-spot">{label(mate && !other ? sure ? `إنت و${mate.name}` : `إنت، وممكن ${mate.name}` : "إنت", "bg-sun")}<div className="relative flex items-end"><Figure role={me.role} />{mate && !other && <Figure role={mate.role} />}</div></div>, spots.mine)}
      {spots?.theirs && mate && createPortal(<div className="home-spot">{label(sure ? mate.name : `ممكن ${mate.name}`, "bg-white")}<div className="relative"><Figure role={mate.role} /></div></div>, spots.theirs)}
      <p className="pointer-events-none absolute start-3 top-3 rounded-xl bg-ink/85 px-3 py-1.5 text-sm text-white">{noStreets ? "الشوارع بدها إنترنت. الطريق © OpenStreetMap" : "أماكن تقريبية حسب المنطقة"}</p>
    </div>
  );
}
