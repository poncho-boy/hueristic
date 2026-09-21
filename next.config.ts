import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dev server otherwise rejects requests whose Host is a bare IP, which
  // silently prevents client-side JavaScript from loading — the page renders
  // but never hydrates. Only affects `next dev`.
  allowedDevOrigins: ["127.0.0.1"],
};

export default nextConfig;
