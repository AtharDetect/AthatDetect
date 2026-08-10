import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import { apiMiddleware } from "./server/api.mjs";

/**
 * The same API handlers back the dev server and the production server
 * (server/index.mjs), so what you demo is what you deploy.
 *
 * `__ARTIFACT__` marks the single-file build destined for the Artifact host.
 * That page has no server behind it and a CSP that blocks outbound requests,
 * so the live path is compiled out rather than left to fail: firing a request
 * at whatever host happens to be serving the file, and then reporting the
 * refusal as if it were a monitoring outage, would be a worse lie than simply
 * stating that this build reads a dated capture.
 */
export default defineConfig({
  define: {
    __ARTIFACT__: JSON.stringify(process.env.ATHAR_ARTIFACT === "1"),
  },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "athar-api",
      configureServer(server) {
        server.middlewares.use(apiMiddleware);
      },
    },
  ],
  resolve: {
    alias: { "@": path.resolve(process.cwd(), "src") },
  },
  server: { port: 5180, host: true },
});
