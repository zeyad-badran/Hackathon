/** عين, the character of the app. Each moment has its own picture in public/ain. */
export type AinPose = "hello" | "assistant" | "thinking" | "face" | "card" | "reading" | "schedule" | "loading" | "waiting" | "match" | "empty" | "guide" | "driver" | "rider" | "girl" | "boy" | "code" | "done" | "sorry" | "nashmi" | "pay" | "taxi";

/** The words next to him always say the same thing, so screen readers skip the picture. */
export const Ain = ({ pose, size = 120, className = "" }: { pose: AinPose; size?: number; className?: string }) => (
  <img src={`/ain/${pose}.svg`} alt="" width={size} height={size} draggable={false} className={`shrink-0 object-contain ${className}`} style={{ width: size, height: size }} />
);

/** The assistant's picture in the chat. */
export const AinFace = ({ size = 40 }: { size?: number }) => <Ain pose="face" size={size} className="rounded-full" />;

export const Loading = ({ text, children }: { text: string; children?: React.ReactNode }) => (
  <div role="status" className="grid place-items-center gap-3 py-16 text-center"><Ain pose="loading" size={180} /><b className="text-lg">{text}</b>{children}</div>
);
