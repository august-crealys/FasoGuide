import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";
const p = (s: string) => fileURLToPath(new URL(s, import.meta.url));
export default defineConfig({
  resolve: { alias: { "@FasoGuide/shared": p("./packages/shared/src/index.ts"), "@FasoGuide/rules": p("./packages/rules/src/index.ts"), "@": p("./apps/api/src") } },
  test: { include: ["packages/**/*.test.ts", "apps/api/src/**/*.test.ts"] },
});
