import { resolve } from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const root = resolve(import.meta.dirname, "src");
const outDir = resolve(import.meta.dirname, "dist");

// https://vitejs.dev/config/
export default defineConfig({
  root,
  plugins: [react()],
  base: "/Portfolio",
  build: {
    outDir,
    emptyOutDir: true,
    rolldownOptions: {
      input: {
        main: resolve(root, "index.html")
      },
    },
  },
});
