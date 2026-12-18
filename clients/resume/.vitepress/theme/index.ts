import type { Theme } from "vitepress";
import ResumeLayout from "./ResumeLayout.vue";
import ResumePage from "./components/ResumePage.vue";
import "@fontsource/carlito/400.css";
import "@fontsource/carlito/700.css";
import "@fontsource/carlito/400-italic.css";
import "@fontsource/carlito/700-italic.css";
import "./style.css";

export default {
  Layout: ResumeLayout,
  enhanceApp({ app }) {
    app.component("ResumePage", ResumePage);
  },
} as Theme;
