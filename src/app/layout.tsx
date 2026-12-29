import type { Metadata, Viewport } from "next";
import { Pwa } from "@/components/Pwa";
import { StoreProvider } from "@/lib/store";
import "./globals.css";

export const metadata: Metadata = {
  title: "عطريقك | طريقي طريقك",
  description: "بنلاقيلك زميل من منطقتك وبنفس دوامك، عشان تروحوا وترجعوا سوا.",
  applicationName: "عطريقك",
  appleWebApp: { capable: true, title: "عطريقك", statusBarStyle: "default" },
};
export const viewport: Viewport = { themeColor: "#231942", viewportFit: "cover" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="ar" dir="rtl"><body><Pwa /><StoreProvider>{children}</StoreProvider></body></html>;
}
