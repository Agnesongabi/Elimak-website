import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development, /api and /media requests go to the Django server.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": "http://127.0.0.1:8000",
      "/media": "http://127.0.0.1:8000",
    },
  },
});
