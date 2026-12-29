import type { Metadata, Viewport } from "next";
import { StoreProvider } from "@/lib/store";
import "./globals.css";

export const metadata: Metadata = {
  title: "عطريقك | طريقي طريقك",
  description: "بنلاقيلك زميل من منطقتك وبنفس دوامك، عشان تروحوا وترجعوا سوا.",
};
export const viewport: Viewport = { themeColor: "#f6f8f5", viewportFit: "cover" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="ar" dir="rtl"><body><StoreProvider>{children}</StoreProvider></body></html>;
}
