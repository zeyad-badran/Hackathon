"use client";
import { tr } from "@/lib/lang";
import "maplibre-gl/dist/maplibre-gl.css";
import type { GeoJSONSource, Map as MapT, Marker } from "maplibre-gl";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLang } from "@/components/Lang";
import { Traveller } from "@/components/Journey";
import { AREAS } from "@/lib/areas";
import { track } from "@/lib/geo";
import { ROUTES, type LngLat } from "@/lib/routes";
import type { AreaId, Gender, Role } from "@/lib/types";

type Person = { name: string; role: Role; gender: Gender; area: AreaId };
const lines = (all: LngLat[][]) => ({ type: "FeatureCollection" as const, features: all.map((c) => ({ type: "Feature" as const, properties: {}, geometry: { type: "LineString" as const, coordinates: c } })) });
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** One trip of the light along the road, and how much of the road it covers. */
const LAP_MS = 5000, TAIL = 0.22;

const Figure = ({ role, gender }: Pick<Person, "role" | "gender">) => role === "driver"
  ? <svg viewBox="-52 -62 104 64" className="w-20 md:w-28 drop-shadow-lg"><Traveller role="driver" gender={gender} /></svg>
  : <svg viewBox="-34 -63 64 65" className="w-14 md:w-20 drop-shadow-lg"><Traveller role="rider" gender={gender} /></svg>;

type Box = { l: number; r: number; t: number; b: number };
const GAP = 10;
const hit = (a: Box, b: Box) => a.l < b.r + GAP && b.l < a.r + GAP && a.t < b.b + GAP && b.t < a.b + GAP;
/** The size of the card that floats over the map on wide screens, with its margin. */
const CARD = { w: 23 * 16 + 32, h: 240 };

/** You, your classmate and the road to campus. People stand at a public point of their area, never at a real position. */
export default function HomeMap({ me, mate, sure, onFail }: { me: Person; mate?: Person; /** The classmate has accepted. */ sure: boolean; onFail: () => void }) {
  const { lang } = useLang();
  const holder = useRef<HTMLDivElement>(null);
  const [spots, setSpots] = useState<{ mine: HTMLElement; theirs?: HTMLElement } | null>(null);
  const [noStreets, setNoStreets] = useState(false);
  const other = mate && mate.area !== me.area ? mate.area : null;
  const tidy = useRef(() => {});
  const refit = useRef(() => {});
  const failed = useRef(onFail);
  useEffect(() => { failed.current = onFail; });

  useEffect(() => {
    let dead = false, id = 0, seen = true;
    let m: MapT | undefined;
    const paths = [me.area, ...(other ? [other] : [])].map((a) => ROUTES[a].path);
    const tracks = paths.map(track);
    const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    const all = paths.flat(), lng = all.map((p) => p[0]), lat = all.map((p) => p[1]);
    const area = [[Math.min(...lng), Math.min(...lat)], [Math.max(...lng), Math.max(...lat)]] as [LngLat, LngLat];
    let campus: Marker | undefined, people: Marker[] = [];
    const dots = tracks.flatMap((k) => Array.from({ length: 25 }, (_, i) => k.point(i / 24)));
    const box = (k: Marker): Box => { const p = m!.project(k.getLngLat()), at = k.getOffset(), el = k.getElement(), w = el.offsetWidth / 2; return { l: p.x + at.x - w, r: p.x + at.x + w, t: p.y + at.y - el.offsetHeight, b: p.y + at.y }; };
    const around = (all: Box[]): Box => ({ l: Math.min(...all.map((x) => x.l)), r: Math.max(...all.map((x) => x.r)), t: Math.min(...all.map((x) => x.t)), b: Math.max(...all.map((x) => x.b)) });
    /** Fits the road and the real size of the signs into one part of the map. The signs do not grow with the map, so it takes a few steps. */
    const fitInto = (free: Box) => {
      m!.jumpTo({ ...m!.cameraForBounds(area, { padding: 60, pitch: 42, bearing: 0 }), pitch: 42 });
      for (let i = 0; i < 10; i++) {
        tidy.current();
        const road = around(dots.map((d) => { const p = m!.project(d); return { l: p.x, r: p.x, t: p.y, b: p.y }; }));
        const all = around([road, ...people.map(box), ...(campus ? [box(campus)] : [])]);
        const grow = (room: number, whole: number, part: number) => Math.max(0.5, (room - (whole - part)) / Math.max(part, 1));
        const k = Math.min(grow(free.r - free.l, all.r - all.l, road.r - road.l), grow(free.b - free.t, all.b - all.t, road.b - road.t));
        const x = (all.l + all.r - free.l - free.r) / 2, y = (all.t + all.b - free.t - free.b) / 2;
        m!.jumpTo({ center: m!.unproject([m!.getContainer().clientWidth / 2 + x, m!.getContainer().clientHeight / 2 + y]) });
        m!.setZoom(Math.min(14.5, m!.getZoom() + Math.log2(Math.min(k, 2))));
      }
      tidy.current();
      return { center: m!.getCenter(), zoom: m!.getZoom() };
    };
    refit.current = () => {
      if (!m || !campus) return;
      const w = m.getContainer().clientWidth, h = m.getContainer().clientHeight;
      const wide = matchMedia("(min-width: 768px)").matches, tabs = matchMedia("(max-width: 1023px)").matches;
      const free: Box = { l: 14, r: w - 14, t: 54, b: h - (wide ? (tabs ? 136 : 36) : 60) };
      if (!wide) { fitInto(free); return; }
      // The road goes beside the card or above it, where it can be bigger.
      const beside = lang === "en" ? { ...free, l: CARD.w + 14 } : { ...free, r: w - CARD.w - 14 };
      const above = { ...free, b: h - CARD.h - (tabs ? 112 : 32) };
      const one = fitInto(beside), two = fitInto(above);
      if (one.zoom > two.zoom) fitInto(beside);
    };
    /** Moves people and the campus sign apart, so that no name covers another. */
    tidy.current = () => {
      if (!m || !campus) return;
      const plain = (k: Marker): Box => { const p = m!.project(k.getLngLat()), el = k.getElement(), w = el.offsetWidth / 2; return { l: p.x - w, r: p.x + w, t: p.y - el.offsetHeight, b: p.y }; };
      const boxes = people.map(plain);
      const [a, b] = boxes;
      if (b && hit(a, b)) {
        const left = a.l + a.r <= b.l + b.r ? 0 : 1, one = boxes[left], two = boxes[1 - left], push = (one.r + GAP + 1 - two.l) / 2;
        one.l -= push; one.r -= push; two.l += push; two.r += push;
        people[left].setOffset([-push, 0]); people[1 - left].setOffset([push, 0]);
      } else people.forEach((k) => k.setOffset([0, 0]));
      const el = campus.getElement(), at = plain(campus), w = at.r - at.l, h = at.b - at.t;
      const move = (x: number, y: number) => ({ l: at.l + x, r: at.r + x, t: at.t + y, b: at.b + y });
      const places: [string, number, number][] = [["up", 0, 0], ["down", 0, h], ["side", w / 2 + 12, h / 2], ["side", -w / 2 - 12, h / 2]];
      const [way, x, y] = places.find(([, x, y]) => !boxes.some((o) => hit(o, move(x, y)))) ?? places[1];
      el.dataset.way = way; campus.setOffset([x, y]);
    };
    import("maplibre-gl").then((gl) => {
      if (dead || !holder.current) return;
      gl.setWorkerUrl("/map/maplibre-gl-worker.mjs");
      // Not draggable, so a finger on the map still scrolls the page.
      m = new gl.Map({ container: holder.current, style: "/map-style.json", center: tracks[0].point(0.5), zoom: 12, pitch: 42, interactive: false, attributionControl: false });
      // The card is at the start side, so the credit goes to the other one.
      m.addControl(new gl.AttributionControl({ compact: false }), lang === "en" ? "bottom-right" : "bottom-left");
      watch.observe(holder.current);
      let tiles = false;
      m.on("sourcedata", (e) => { if (e.sourceId === "omt" && e.tile) { tiles = true; setNoStreets(false); } });
      m.on("error", (e) => { if (!tiles && (e as { sourceId?: string }).sourceId === "omt") setNoStreets(true); });
      m.on("resize", () => refit.current());
      m.once("style.load", () => {
        if (dead || !m) return;
        // Our own signs name the areas. The street names would lie under them.
        for (const l of ["road-names", "places"]) if (m.getLayer(l)) m.setLayoutProperty(l, "visibility", "none");
        const layout = { "line-cap": "round", "line-join": "round" } as const;
        const under = m.getLayer("buildings") ? "buildings" : undefined;
        m.addSource("roads", { type: "geojson", data: lines(paths) });
        m.addSource("light", { type: "geojson", data: lines([]) });
        m.addLayer({ id: "glow", type: "line", source: "roads", layout, paint: { "line-color": "#a98bff", "line-width": 22, "line-opacity": 0.22, "line-blur": 8 } }, under);
        m.addLayer({ id: "roads", type: "line", source: "roads", layout, paint: { "line-color": "#a98bff", "line-width": 8 } }, under);
        m.addLayer({ id: "light", type: "line", source: "light", layout, paint: { "line-color": "#c6f135", "line-width": 8 } }, under);
        const stand = (at: LngLat) => { const el = document.createElement("div"); return new gl.Marker({ element: el, anchor: "bottom" }).setLngLat(at).addTo(m!); };
        campus = stand(paths[0][paths[0].length - 1]);
        campus.getElement().classList.add("map-pin", "map-pin-white");
        campus.getElement().innerHTML = tr("<span>الجامعة</span><i></i>", "<span>Campus</span><i></i>");
        people = paths.map((p) => stand(p[0]));
        setSpots({ mine: people[0].getElement(), theirs: people[1]?.getElement() });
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
  }, [me.area, other, lang]);

  // The names have their size only after they are drawn.
  useLayoutEffect(() => { if (spots) refit.current(); }, [spots, sure, mate?.name]);

  const label = (text: string, area: AreaId, color: string) => <span className={`relative z-10 whitespace-nowrap rounded-xl px-3 py-1 text-center text-ink shadow-lg ${color}`}><b className="block text-sm font-extrabold leading-5 md:text-base md:leading-6">{text}</b><span className="block text-xs leading-4">{AREAS[area].name}</span></span>;
  return (
    <div className="home-map absolute inset-0">
      <div ref={holder} dir="ltr" className="h-full w-full" role="img" aria-label={tr(`خريطة تقريبية من ${AREAS[me.area].name} للجامعة، حوالي ${ROUTES[me.area].km} كيلو${mate ? `، ${sure ? "مع" : "وممكن مع"} ${mate.name} من ${AREAS[mate.area].name}` : ""}`, `Approximate map from ${AREAS[me.area].name} to the university, about ${ROUTES[me.area].km} km${mate ? `, ${sure ? "with" : "maybe with"} ${mate.name} from ${AREAS[mate.area].name}` : ""}`)} />
      {!spots && <p className="absolute inset-0 grid place-items-center text-white/75">{tr("عم نجهّز الخريطة...", "Preparing the map...")}</p>}
      {spots && createPortal(
        <div className="home-spot">{label(mate && !other ? sure ? tr(`إنت و${mate.name}`, `You and ${mate.name}`) : tr(`إنت، وممكن ${mate.name}`, `You, maybe ${mate.name}`) : tr("إنت", "You"), me.area, "bg-sun")}<div className="relative flex items-end gap-2"><Figure {...me} />{mate && !other && <Figure {...mate} />}</div></div>, spots.mine)}
      {spots?.theirs && mate && createPortal(<div className="home-spot">{label(sure ? mate.name : tr(`ممكن ${mate.name}`, `Maybe ${mate.name}`), mate.area, "bg-white")}<div className="relative"><Figure {...mate} /></div></div>, spots.theirs)}
      <p className="pointer-events-none absolute start-3 top-3 rounded-xl bg-ink/85 px-3 py-1.5 text-sm text-white">{noStreets ? tr("الشوارع بدها إنترنت. الطريق © OpenStreetMap", "Streets need internet. Road © OpenStreetMap") : tr("أماكن تقريبية حسب المنطقة", "Approximate places, by area")}</p>
    </div>
  );
}
