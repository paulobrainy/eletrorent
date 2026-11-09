import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  publicDir: path.resolve(__dirname, "../../brand"),
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:3333",
    },
  },
  resolve: {
    alias: {
      "@eletrorent/shared": path.resolve(__dirname, "../../packages/shared/src/index.ts"),
    },
  },
});
