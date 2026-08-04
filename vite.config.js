import { defineConfig } from "vite";
import solid from "vite-plugin-solid";

export default defineConfig({
  base: "./",
  root: "solid-source",
  plugins: [solid()],
  build: {
    emptyOutDir: true,
    minify: false,
    outDir: "../solid",
  },
});
