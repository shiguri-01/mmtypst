import solidVite from "@solidjs/vite-plugin";
import solid from "unplugin-solid/rolldown";
import { defineConfig } from "vite-plus";

export default defineConfig({
  plugins: [solidVite({ refresh: false })],
  test: {
    include: ["tests/browser.test.tsx"],
  },
  pack: [
    {
      name: "browser",
      entry: ["src/index.tsx"],
      outDir: "dist/browser",
      platform: "neutral",
      plugins: [
        solid({
          solid: {
            generate: "dom",
            hydratable: true,
          },
        }),
      ],
      dts: { generator: "tsgo" },
      exports: false,
    },
    {
      name: "server",
      entry: ["src/index.tsx"],
      outDir: "dist/server",
      platform: "neutral",
      plugins: [
        solid({
          ssr: true,
          solid: {
            generate: "ssr",
            hydratable: true,
          },
        }),
      ],
      dts: { generator: "tsgo" },
      exports: false,
    },
  ],
  lint: {
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },
});
