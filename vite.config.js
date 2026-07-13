import { defineConfig } from "vite";
import { resolve } from "path";

// base "./" makes the built site work from any folder or sub-path,
// so the dist/ output can be dropped onto any static host.
export default defineConfig({
  base: "./",
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        patient: resolve(__dirname, "patient.html"),
      },
    },
  },
});
