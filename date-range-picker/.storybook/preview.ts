import "../src/index.css";   // 👈 ADD THIS LINE

import type { Preview } from "@storybook/react-vite";

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
    a11y: {
      test: "todo",
    },
  },
};

export default preview;