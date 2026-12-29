import type { NextConfig } from "next";

const config: NextConfig = {
  // Replit shows the dev server on its own domains.
  allowedDevOrigins: ["*.replit.dev", "*.worf.replit.dev", "*.picard.replit.dev", "*.replit.app"],
};
export default config;
