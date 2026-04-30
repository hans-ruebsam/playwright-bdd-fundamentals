# Playwright BDD – Proof of Concept

Ein minimales Lernprojekt, das zeigt, wie **Behavior Driven Development (BDD)** mit Gherkin-Feature-Dateien und [playwright-bdd](https://vitalets.github.io/playwright-bdd/) in TypeScript umgesetzt wird.

## Technologie-Stack

| Paket | Version | Zweck |
|---|---|---|
| `@playwright/test` | ^1.59 | Browser-Automatisierung + Test-Runner |
| `playwright-bdd` | ^8.5 | Verbindet Gherkin mit Playwright |
| `typescript` | ^6.0 | Typsichere Step Definitions |

## Projektstruktur

```
playwright-bdd-poc/
├── features/                    # Gherkin-Szenarien (.feature)
│   └── dokumentation.feature
├── steps/                       # TypeScript-Implementierungen der Steps
│   └── dokumentation.steps.ts
├── pages/                       # Page Objects
│   └── PlaywrightHomePage.ts
├── .features-gen/               # Auto-generiert von bddgen (nicht ins Git)
├── playwright.config.ts
└── tsconfig.json
```

## Voraussetzungen

- Node.js ≥ 18
- npm ≥ 9

## Setup

```bash
npm install
npx playwright install chromium
```

## Tests ausführen

```bash
# Headless (CI-Modus)
npm test

# Mit sichtbarem Browser
npm run test:headed

# Interaktiver UI-Modus (empfohlen zum Debuggen)
npm run test:ui

# HTML-Report öffnen
npm run report
```

> `npm test` führt automatisch `bddgen` aus, bevor Playwright startet.
> Dabei werden die `.feature`-Dateien in reguläre Playwright-Testdateien unter `.features-gen/` übersetzt.

## BDD-Ablauf

```
features/*.feature   →   bddgen   →   .features-gen/*.spec.js   →   playwright test
     (Gherkin)                          (generiert, kein Edit)          (Ausführung)
```

Step Definitions in `steps/` verbinden jeden Gherkin-Satz mit dem eigentlichen Playwright-Code.
Page Objects in `pages/` kapseln die Selektoren und Interaktionen pro Seite.

## Schritt-für-Schritt-Anleitung

Eine ausführliche Erklärung aller Konfigurationsschritte und Konzepte findet sich in
[playwright-bdd-setup.md](playwright-bdd-setup.md).
