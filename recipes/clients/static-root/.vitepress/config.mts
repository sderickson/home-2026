import { defineConfig } from "vitepress";
import vuetify from "vite-plugin-vuetify";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  title: "Recipes",
  description: "Static root site for Recipes",
  srcDir: "./content",
  vite: {
    ssr: {
      noExternal: ["vuetify"],
    },
    plugins: [
      vuetify({
        styles: {
          configFile: path.resolve(__dirname, "./vuetify-overrides.scss"),
        },
      }),
    ],
  },
  head: [
  ],
});
