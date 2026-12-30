import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/** Configure Vite's React transform and local development server. */
export default defineConfig({
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    port: 5173,
  },
});
