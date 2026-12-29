/** عين, the character of the app. Each moment has its own picture in public/ain. */
export type AinPose = "hello" | "assistant" | "thinking" | "face" | "card" | "reading" | "schedule" | "loading" | "waiting" | "match" | "empty" | "guide" | "driver" | "code" | "done" | "sorry" | "nashmi" | "pay" | "taxi";

const LOW = "M262 178C160 176 92 212 98 262C106 332 226 344 312 296", TOP = "M278 78C240 40 142 46 136 112C132 164 196 180 262 178";
const HAIR = "#4b28a3", PINK = "#ff7d93";

/**
 * Ain as a drawing inside another picture, 63 high, with his feet at 0,0. He is in public/ain as whole pictures too.
 * The girl has the same letter in swapped colours, with long hair, a bow and eyelashes.
 */
export function AinFigure({ girl, cap, bag, sitting }: { girl?: boolean; cap?: boolean; /** The colour of the backpack. With it, one arm asks for a ride. */ bag?: string; /** No legs, for a seat in a car. */ sitting?: boolean }) {
  const [low, top] = girl ? ["var(--color-sun)", "var(--color-road)"] : ["var(--color-road)", "var(--color-sun)"];
  const line = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <g transform="scale(.178) translate(-206 -372)">
      {girl && <path d="M126 104C104 6 306-6 322 92C328 140 350 176 340 232C318 236 296 222 288 196L262 110Z" fill={HAIR} stroke="var(--color-ink)" strokeWidth="12" strokeLinejoin="round" />}
      {!sitting && <g {...line}><path d="M178 326L172 358M238 330L244 358" stroke="var(--color-ink)" strokeWidth="25" /><path d="M178 326L172 358M238 330L244 358" stroke="var(--color-mint)" strokeWidth="13" /><path d="M144 372q0-20 26-20q14 0 14 20ZM232 372q0-20 14-20q26 0 26 20Z" stroke="var(--color-ink)" strokeWidth="10" /><path d="M144 372q0-20 26-20q14 0 14 20ZM232 372q0-20 14-20q26 0 26 20Z" style={{ fill: "var(--color-mint)" }} /></g>}
      {bag && <g stroke="var(--color-ink)" strokeWidth="12"><path d="M296 190V172Q316 156 334 172V190" fill="none" /><rect x="262" y="186" width="96" height="112" rx="30" fill={bag} /><path d="M288 250H340" strokeLinecap="round" strokeWidth="9" /></g>}
      <g {...line}>
        {bag && <g className="hail"><path d="M112 292Q52 284 50 236" stroke="var(--color-ink)" strokeWidth="32" /><path d="M112 292Q52 284 50 236" stroke={low} strokeWidth="20" /><circle cx="50" cy="224" r="19" stroke="var(--color-ink)" strokeWidth="7" style={{ fill: "var(--color-mint)" }} /></g>}
        <path d={LOW} stroke="var(--color-ink)" strokeWidth="76" /><path d={TOP} stroke="var(--color-ink)" strokeWidth="76" />
        <path d={LOW} stroke={low} strokeWidth="62" /><path d={LOW} stroke={girl ? "var(--color-ink)" : "#fff"} strokeWidth="6" strokeDasharray="17 19" />
        <path d={TOP} stroke={top} strokeWidth="62" />
      </g>
      <circle cx="174" cy="104" r="39" fill="#fff" /><circle cx="246" cy="100" r="39" fill="#fff" />
      {girl && <path d="M144 80L128 66M156 68L145 50M266 64L276 46M278 75L294 60" fill="none" stroke="var(--color-ink)" strokeWidth="9" strokeLinecap="round" />}
      {[[180, 108], [240, 104]].map(([x, y]) => <g key={x} className="blink" style={{ transformBox: "fill-box", transformOrigin: "center" }}><ellipse cx={x} cy={y} rx="16" ry="20" fill="var(--color-ink)" /><circle cx={x + 5} cy={y - 8} r="6" fill="#fff" /></g>)}
      <path d="M190 146Q212 153 234 146Q230 170 212 170Q194 170 190 146Z" fill="var(--color-ink)" /><path d="M201 166Q212 156 223 166Q212 172 201 166Z" fill={PINK} />
      <ellipse cx="150" cy="150" rx="12" ry="8" fill="#ff9db0" /><ellipse cx="268" cy="146" rx="12" ry="8" fill="#ff9db0" />
      {cap && <><path d="M150 34Q206 10 262 28V56Q206 36 150 62Z" fill={HAIR} /><path d="M206-34L318 4L206 40L96 6Z" fill="var(--color-road)" stroke="var(--color-ink)" strokeWidth="7" strokeLinejoin="round" /><path d="M206-34L318 4L206 40Z" fill="var(--color-mint)" /><path d="M206 3L108 14V52" fill="none" stroke="#ffb020" strokeWidth="7" strokeLinecap="round" /><path d="M98 50h20l4 28H94Z" fill="#ffb020" /></>}
      {girl && <g transform="translate(316 118) rotate(14)" fill={PINK} stroke="var(--color-ink)" strokeWidth="7" strokeLinejoin="round"><path d="M0 0L-34-20V20ZM0 0L34-20V20Z" /><circle r="10" /></g>}
    </g>
  );
}

/** The words next to him always say the same thing, so screen readers skip the picture. */
export const Ain = ({ pose, size = 120, className = "" }: { pose: AinPose; size?: number; className?: string }) => (
  <img src={`/ain/${pose}.svg`} alt="" width={size} height={size} draggable={false} className={`shrink-0 object-contain ${className}`} style={{ width: size, height: size }} />
);

/** The assistant's picture in the chat. */
export const AinFace = ({ size = 40 }: { size?: number }) => <Ain pose="face" size={size} className="rounded-full" />;

/** Ain among the menu icons. His face is a bit bigger than a line icon, so that it stays readable. */
export const AinIcon = ({ size = 24, className = "" }: { size?: number; strokeWidth?: number; className?: string }) => <Ain pose="face" size={size + 8} className={`-m-1 max-w-none rounded-full ${className}`} />;

export const Loading = ({ text, children }: { text: string; children?: React.ReactNode }) => (
  <div role="status" className="grid place-items-center gap-3 py-16 text-center"><Ain pose="loading" size={180} /><b className="text-lg">{text}</b>{children}</div>
);
