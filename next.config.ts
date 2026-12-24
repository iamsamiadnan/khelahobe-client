import type { NextConfig } from "next";

const apiUrl = process.env.API_URL ?? "http://localhost:5000";

const nextConfig: NextConfig = {
  // Small self-contained server for the Docker image
  output: "standalone",
  // The browser only ever talks to this origin, so the login cookie needs no CORS.
  // Read at build time
  rewrites: async () => [
    { source: "/api/:path*", destination: `${apiUrl}/api/:path*` },
    // Uploaded turf images are stored on the backend
    { source: "/uploads/:path*", destination: `${apiUrl}/uploads/:path*` },
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
