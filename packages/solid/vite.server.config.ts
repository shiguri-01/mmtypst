import solidVite from "@solidjs/vite-plugin";
import { defineConfig } from "vite-plus";

export default defineConfig({
  plugins: [solidVite({ refresh: false, ssr: true })],
  test: {
    include: ["tests/server.test.tsx"],
    environment: "node",
  },
});
