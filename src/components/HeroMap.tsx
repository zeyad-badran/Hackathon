"use client";
import { tr } from "@/lib/lang";
import { useEffect, useRef } from "react";
import roads from "@/lib/heroRoads.json";

type P = number[];
/** The saved points sit at equal steps along the road, so this curve follows the drawing. */
const curve = (p: P[]) => p.slice(1).reduce((d, c, i) => {
  const a = p[i - 1] ?? p[i], b = p[i], e = p[i + 2] ?? c;
  const f = (n: number) => n.toFixed(1);
  return `${d}C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${c[0]} ${c[1]}`;
}, `M${p[0][0]} ${p[0][1]}`);

const { you, mate, both, southEast, northEast, southWest, northWest } = roads;
const YOU = curve([...you.pts, ...both.pts.slice(1)]);
const MATE = curve(mate.pts);
/** Where the two roads meet, as a share of the lime trip. */
const MEET = `${((you.len / (you.len + both.len)) * 100).toFixed(1)}%`;
const OTHERS = [
  { d: curve([...northEast.pts].reverse().concat(southEast.pts.slice(1))), s: 26, at: -6 },
  { d: curve([...southWest.pts].reverse().concat(northWest.pts.slice(1))), s: 30, at: -17 },
  { d: curve([...southEast.pts].reverse().concat(northEast.pts.slice(1))), s: 34, at: -22 },
];
const on = (d: string) => ({ offsetPath: `path("${d}")` });

const Car = ({ body, glass = "#231942" }: { body: string; glass?: string }) => (
  <g>
    <path d="M24-8L78-28V28L24 8Z" fill="url(#beam)" />
    <rect x="-28" y="-12.5" width="56" height="25" rx="9" fill="#0b0618" opacity=".5" transform="translate(-2 5)" />
    <rect x="-28" y="-12.5" width="56" height="25" rx="9" fill={body} />
    <path d="M8-10q8 10 0 20l-7-2v-16ZM-14-9.500q-6 9.500 0 19l6-2v-15Z" fill={glass} />
    <path d="M26-9v5M26 4v5" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
  </g>
);
const Tag = ({ text, w, fill, x = 0, y = -58 }: { text: string; w: number; fill: string; x?: number; y?: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M${-x * 0.6 - 8} 18L${-x * 0.8} 28L${-x * 0.6 + 8} 18Z`} fill={fill} /><rect x={-w / 2} y="-20" width={w} height="40" rx="12" fill={fill} />
    <text y="6.500" textAnchor="middle" fontSize="19" fontWeight="800" fill="#231942" direction={tr("rtl", "ltr")}>{text}</text>
  </g>
);

/**
 * The start page map: you on the lime road, a classmate on the violet one. They meet at a public point and go on together.
 * It is an illustration. The roads and the student are not real.
 */
export function HeroMap() {
  const box = useRef<HTMLDivElement>(null);
  // Nothing moves while the map is off screen.
  useEffect(() => {
    const el = box.current!;
    const seen = new IntersectionObserver(([e]) => el.toggleAttribute("data-away", !e.isIntersecting));
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return (
    <div ref={box} className="hero-map absolute inset-0" aria-hidden style={{ "--meet": MEET } as React.CSSProperties}>
      <picture>
        <source media="(max-aspect-ratio: 4/5)" srcSet="/brand/hero-map-phone.webp" />
        <img src="/brand/hero-map.webp" alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover" />
      </picture>
      <div className="hero-shade absolute inset-0" />
      <svg viewBox="0 0 1792 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
        <defs><linearGradient id="beam"><stop stopColor="#fff6c9" stopOpacity=".6" /><stop offset="1" stopColor="#fff6c9" stopOpacity="0" /></linearGradient></defs>
        {OTHERS.map((o) => <g key={o.s} className="cruise" style={{ ...on(o.d), animationDuration: `${o.s}s`, animationDelay: `${o.at}s` }}><g transform="scale(.72)" opacity=".8"><Car body="#cfc3ee" /></g></g>)}
        <g className="arrive" style={{ transformOrigin: "790px 930px" }}><ellipse cx="790" cy="930" rx="60" ry="26" fill="none" stroke="var(--color-sun)" strokeWidth="5" /></g>
        <g className="intro-in" transform="translate(785 748)"><Tag text={tr("الجامعة", "Campus")} w={tr(92, 100)} fill="var(--color-sun)" y={0} /></g>
        <g className="mate-go" style={on(MATE)}>
          <ellipse cy="3" rx="13" ry="6" fill="#0b0618" opacity=".5" />
          <path d="M0 2C-6-10-20-22-20-37A20 20 0 1 1 20-37C20-22 6-10 0 2Z" fill="#fff" stroke="var(--color-road)" strokeWidth="3" />
          <circle cx="-6" cy="-38" r="3" fill="var(--color-ink)" /><circle cx="6" cy="-38" r="3" fill="var(--color-ink)" />
          <path d="M0-68L25-58L0-48L-25-58Z" fill="var(--color-road)" />
          <Tag text={tr("زميلك · 9:00", "Classmate · 9:00")} w={tr(132, 184)} fill="#fff" x={tr(-64, -84)} y={-100} />
        </g>
        <g className="you-go you-turn" style={on(YOU)}><Car body="var(--color-sun)" /></g>
        <g className="you-go" style={{ ...on(YOU), offsetRotate: "0deg" }}>
          <g className="alone"><Tag text={tr("إنت · 9:00", "You · 9:00")} w={112} fill="var(--color-sun)" x={56} /></g>
          <g className="together"><Tag text={tr("رايحين سوا", "Going together")} w={tr(122, 152)} fill="#fff" /></g>
        </g>
      </svg>
    </div>
  );
}
