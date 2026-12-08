import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    include: ["**/*.test.{ts,tsx}"],
    exclude: ["node_modules", ".next", "tests/e2e/**"],
    env: {
      NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
    },
  },
  resolve: { alias: { "@": path.resolve(__dirname, ".") } },
});
