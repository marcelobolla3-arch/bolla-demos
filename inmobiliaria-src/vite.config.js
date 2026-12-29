import { defineConfig } from "vite";

export default defineConfig({
  base: "/inmobiliaria/",
  appType: "spa",
  server: {
    host: "127.0.0.1",
    port: 4173,
  },
  preview: {
    host: "127.0.0.1",
    port: 4173,
  },
  build: {
    assetsInlineLimit: 0,
  },
});
