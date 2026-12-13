import { defineConfig } from "vite";
import { staticPages } from "./scripts/static-pages/index.js";

export default defineConfig({
  plugins: [staticPages()],
});
