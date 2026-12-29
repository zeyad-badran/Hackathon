import type { Metadata, Viewport } from "next";
import { LANG_SCRIPT, PageLang } from "@/components/Lang";
import { Pwa } from "@/components/Pwa";
import { StoreProvider } from "@/lib/store";
import "./globals.css";

export const metadata: Metadata = {
  // The title is in PageLang, because it follows the language.
  description: "بنلاقيلك زميل من منطقتك وبنفس دوامك، عشان تروحوا وترجعوا سوا.",
  applicationName: "عطريقك",
  appleWebApp: { capable: true, title: "عطريقك", statusBarStyle: "default" },
};
export const viewport: Viewport = { themeColor: "#231942", viewportFit: "cover" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" data-scroll-behavior="smooth" suppressHydrationWarning>
      {/* While developing, Next.js puts an "Issue" badge over the page. Errors are still in the terminal and the browser console. */}
      {process.env.NODE_ENV === "development" && <head><style>{"nextjs-portal{display:none!important}"}</style></head>}
      <body><script dangerouslySetInnerHTML={{ __html: LANG_SCRIPT }} /><Pwa /><PageLang /><StoreProvider>{children}</StoreProvider></body>
    </html>
  );
}
