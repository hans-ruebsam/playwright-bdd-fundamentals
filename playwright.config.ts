import { defineConfig } from "@playwright/test";
import { defineBddConfig } from "playwright-bdd";

// 1️⃣  BDD-Konfiguration: Wo liegen Feature-Dateien und Step Definitions?
const testDir = defineBddConfig({
  features: "features/**/*.feature",  // Gherkin-Szenarien
  steps: "steps/**/*.ts",             // TypeScript-Implementierungen
});

// 2️⃣  Playwright-Konfiguration (wie bei normalem Playwright)
export default defineConfig({
  testDir,
  timeout: 30_000,
  retries: 1,
  reporter: [["html", { open: "never" }]],

  use: {
    baseURL: "https://playwright.dev",  // Basis-URL für alle Tests
    screenshot: "only-on-failure",
    trace: "on-first-retry",
  },

  projects: [
    {
      name: "chromium",
      use: { browserName: "chromium" },
    },
  ],
});