// @lovable.dev/vite-tanstack-config already includes TanStack Start, React,
// Tailwind, path aliases, and the project's standard Vite setup.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

const isNetlify = process.env["NETLIFY"] === "true";
const netlifyPlugins = isNetlify
  ? [(await import("@netlify/vite-plugin-tanstack-start")).default()]
  : [];

export default defineConfig({
  // Netlify's adapter replaces the default Nitro deployment target.
  ...(isNetlify ? { nitro: false, vite: { plugins: netlifyPlugins } } : {}),
  tanstackStart: {
    server: { entry: "server" },
  },
});
