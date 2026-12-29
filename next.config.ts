import type { NextConfig } from "next";

const config: NextConfig = {
  // Hides the round Next.js badge while developing. Errors still show.
  devIndicators: false,
  // Replit shows the dev server on its own domains.
  allowedDevOrigins: ["*.replit.dev", "*.worf.replit.dev", "*.picard.replit.dev", "*.replit.app"],
};
export default config;
