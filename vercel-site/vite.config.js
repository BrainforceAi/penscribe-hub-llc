import { fileURLToPath } from "node:url";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const at = (path) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      // The server code was written for Base44 and reads its secrets from "base44:runtime".
      // Here they come from environment variables instead.
      { find: "base44:runtime", replacement: at("./src/shims/base44-runtime.js") },
      { find: "@", replacement: at("./src") },
    ],
  },
  plugins: [
    tanstackStart({ srcDirectory: "src" }),
    nitro({ preset: "vercel", vercel: { functions: { maxDuration: 300 } } }),
    react(),
  ],
});
