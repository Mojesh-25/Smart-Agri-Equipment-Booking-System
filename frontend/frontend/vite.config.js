import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],

  optimizeDeps: {
    include: [
      "leaflet",
      "leaflet-draw",
      "react-leaflet",
      "react-leaflet-draw",
    ],
  },

  build: {
    commonjsOptions: {
      transformMixedEsModules: true,
    },
  },
});