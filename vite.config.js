import process from "node:process";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

const REQUIRED_PROD_ENV = ["VITE_API_URL", "VITE_CASHFREE_MODE"];

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  if (command === "build" && mode === "production") {
    const env = loadEnv(mode, process.cwd(), "VITE_");
    const missing = REQUIRED_PROD_ENV.filter((key) => !env[key]);
    if (missing.length) {
      throw new Error(
        `Missing required env var(s) for production build: ${missing.join(", ")}. ` +
          "Set them in Vercel project settings or a local .env (see .env.example)."
      );
    }
    if (!["sandbox", "production"].includes(env.VITE_CASHFREE_MODE)) {
      throw new Error('VITE_CASHFREE_MODE must be "sandbox" or "production".');
    }
  }

  return {
    plugins: [react()],
    test: {
      environment: "jsdom",
      setupFiles: ["./src/test/setup.js"],
      restoreMocks: true,
    },
  };
});
