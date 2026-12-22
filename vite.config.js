import { defineConfig } from "vite";

export default defineConfig({
  base: "./",          // GitHub Pages alt klasörde de çalışsın
  build: {
    outDir: "docs",    // GitHub Pages main/docs klasöründen yayınlar
  },
});
