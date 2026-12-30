import { tr } from "@/lib/lang";
/**
 * The brand mark as a road, with the exact shapes of public/brand/logo-mark-dark.svg.
 * The pin drives it: you start on the lime road, a classmate joins on the violet one, and you arrive.
 */
const TAG = "pop absolute rounded-xl bg-white px-3 py-1 text-sm font-bold text-ink lg:text-lg";
export function LogoRoad({ tags = true }: { tags?: boolean }) {
  return (
    <div className="relative mx-auto w-full max-w-[23rem] lg:max-w-xl" aria-hidden>
      <svg viewBox="-30 -4 260 214" className="w-full overflow-visible">
        <g fill="none" strokeWidth="25" strokeLinecap="round" strokeLinejoin="round">
          <path className="logo-top" pathLength={1} stroke="var(--color-sun)" d="M118 34C96 16 56 26 56 58C56 86 90 92 120 86" />
          <path className="logo-bottom" pathLength={1} stroke="var(--color-mint)" d="M120 86C68 88 34 112 34 142C34 188 104 194 156 170" />
        </g>
        <g className="logo-pin"><g className="logo-hop">
          <path fill="var(--color-ink)" d="M156 172C145.2 150.4 120 133.2 120 108A36 36 0 1 1 192 108C192 133.2 166.8 150.4 156 172Z" />
          <path fill="#fff" fillRule="evenodd" d="M156 164C147.3 146.6 127 128.3 127 108A29 29 0 1 1 185 108C185 128.3 164.7 146.6 156 164ZM144.4 108a11.6 11.6 0 1 0 23.2 0a11.6 11.6 0 1 0 -23.2 0Z" />
        </g></g>
      </svg>
      {tags && <>
      <span className={`${TAG} left-[64%] top-[7%]`} style={{ animationDelay: "0.3s" }}>{tr("إنت · 9:00", "You · 9:00")}</span>
      <span className={`${TAG} left-0 top-[43%]`} style={{ animationDelay: "1.8s" }}>{tr("زميلك · 9:00", "Classmate · 9:00")}</span>
      <span className={`${TAG} left-[68%] top-[86%] !bg-sun`} style={{ animationDelay: "3.3s" }}>{tr("الجامعة", "Campus")}</span>
      </>}
    </div>
  );
}
