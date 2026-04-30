# Playwright-BDD mit TypeScript – Hands-on Setup in VS Code

> **Ziel:** Du richtest ein funktionierendes BDD-Testprojekt von Null auf ein,
> verstehst dabei jeden Schritt und kannst das Gelernte auf das übernommene Projekt übertragen.

---

## Voraussetzungen prüfen

Öffne ein Terminal in VS Code (`Strg+ö` oder `Terminal → Neues Terminal`) und prüfe:

```bash
node --version    # Sollte v18 oder höher zeigen
npm --version     # Sollte v9 oder höher zeigen
```

Falls Node nicht installiert ist: https://nodejs.org (LTS-Version herunterladen)

### Auf Fedora per dnf

```bash
sudo dnf install nodejs npm` 
```


---

## Schritt 1 – Projektordner anlegen

```bash
mkdir playwright-bdd-learn
cd playwright-bdd-learn
code .
```

> Der letzte Befehl öffnet den Ordner direkt in VS Code.
> Ab jetzt arbeitest du im integrierten Terminal (`Strg+ö`).

---

## Schritt 2 – npm-Projekt initialisieren

```bash
npm init -y
```

**Was passiert hier?**
`npm init -y` legt eine `package.json` an – die „Schaltzentrale" jedes Node-Projekts.
Sie listet später alle Abhängigkeiten und deine Skripte.

Öffne die entstandene `package.json` und schau sie kurz an.

---

## Schritt 3 – Pakete installieren

```bash
npm install --save-dev @playwright/test playwright-bdd typescript @types/node
```

**Was wird installiert?**

| Paket | Zweck |
|---|---|
| `@playwright/test` | Browser-Automatisierung + Test-Runner |
| `playwright-bdd` | Verbindet Gherkin-Feature-Dateien mit Playwright |
| `typescript` | TypeScript-Compiler |
| `@types/node` | TypeScript-Typen für Node.js (z. B. `process`, `path`) |

> Nach der Installation findest du alle Pakete im Ordner `node_modules/` und
> als Einträge unter `devDependencies` in der `package.json`.

---

## Schritt 4 – Browser installieren

```bash
npx playwright install chromium
```

Playwright bringt eigene Browser-Binaries mit – unabhängig von deinem System-Chrome.
Für den Anfang reicht Chromium.

---

## Schritt 5 – TypeScript konfigurieren

Lege im Projektstamm eine neue Datei `tsconfig.json` an und füge ein:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "CommonJS",
    "moduleResolution": "Node",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "outDir": "./dist"
  },
  "include": ["**/*.ts"],
  "exclude": ["node_modules", "dist", ".features-gen"]
}
```

**Was bedeutet das?**
- `"module": "CommonJS"` – playwright-bdd v8 erwartet CommonJS-Module
- `"strict": true` – aktiviert strenge TypeScript-Prüfungen (empfohlen)
- `"exclude": [".features-gen"]` – den auto-generierten Ordner ignorieren

---

## Schritt 6 – Playwright konfigurieren

Lege `playwright.config.ts` im Projektstamm an:

```typescript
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
```

> **Merke:** `defineBddConfig()` gibt einen Pfad zurück, den Playwright als
> `testDir` nutzt – nämlich den Ordner `.features-gen/`, wo `bddgen` später
> die generierten Testdateien ablegt.

---

## Schritt 7 – npm-Skripte hinzufügen

Öffne `package.json` und ersetze den `"scripts"`-Abschnitt:

```json
"scripts": {
  "bddgen":       "bddgen",
  "test":         "bddgen && playwright test",
  "test:headed":  "bddgen && playwright test --headed",
  "test:ui":      "bddgen && playwright test --ui",
  "report":       "playwright show-report"
}
```

**Warum immer `bddgen &&` davor?**
`bddgen` liest deine `.feature`-Dateien und generiert daraus echte Playwright-Testdateien
im Ordner `.features-gen/`. Ohne diesen Schritt testet Playwright veraltete Dateien.

---

## Schritt 8 – Projektstruktur anlegen

```bash
mkdir features steps pages
```

Dein Projekt sieht jetzt so aus:

```
playwright-bdd-learn/
├── features/       ← hier kommen die .feature-Dateien rein
├── steps/          ← hier kommt der TypeScript-Code rein
├── pages/          ← hier kommen die Page Objects rein
├── node_modules/
├── package.json
├── playwright.config.ts
└── tsconfig.json
```

---

## Schritt 9 – Page Object anlegen

Lege `pages/PlaywrightHomePage.ts` an:

```typescript
import { Page, Locator } from "@playwright/test";

/**
 * Page Object Model (POM) für die Playwright-Startseite.
 *
 * Ein POM kapselt alle Interaktionen mit einer Seite an einem Ort.
 * Vorteile:
 *   - Selektoren nur einmal pflegen
 *   - Tests bleiben schlank und lesbar
 *   - Bei UI-Änderungen nur diese Datei anpassen
 */
export class PlaywrightHomePage {
  readonly heading: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.locator("h1");
  }

  /** Öffnet die Startseite (baseURL aus playwright.config.ts) */
  async besuchen(): Promise<void> {
    await this.page.goto("/");
  }

  /** Klickt einen Link anhand seines sichtbaren Textes */
  async linkKlicken(linkText: string): Promise<void> {
    await this.page.getByRole("link", { name: linkText, exact: true }).click();
  }
}
```

> **`getByRole`** ist die empfohlene Playwright-Methode zum Finden von Elementen –
> sie denkt so wie ein Nutzer (und wie Screen-Reader): nach Rolle + sichtbarem Text.

---

## Schritt 10 – Feature-Datei schreiben

Lege `features/dokumentation.feature` an.
Das ist **kein Code** – sondern lesbares Deutsch/Englisch in Gherkin-Syntax:

```gherkin
# Feature beschreibt ein Thema / eine Funktion der Anwendung
Feature: Playwright Dokumentation erkunden
  Als Lernender
  möchte ich die Playwright-Website besuchen
  damit ich verstehe, wie Navigation und Assertions funktionieren

  # Szenario 1: Einfachster möglicher Test
  Scenario: Startseite aufrufen und Titel prüfen
    Given ich die Playwright-Startseite öffne
    Then sehe ich den Seitentitel "Fast and reliable end-to-end testing for modern web apps"

  # Szenario 2: Navigation testen
  Scenario: Zur Dokumentation navigieren
    Given ich die Playwright-Startseite öffne
    When ich auf "Get started" klicke
    Then enthält die URL "intro"

  # Szenario 3: Scenario Outline – gleicher Ablauf, verschiedene Datensätze
  Scenario Outline: Verschiedene Seiten aufrufen
    Given ich die Playwright-Startseite öffne
    When ich auf "<linkText>" klicke
    Then enthält die URL "<erwarteteUrl>"

    Examples:
      | linkText    | erwarteteUrl |
      | Get started | intro        |
      | Docs        | docs         |
```

**Die drei Schlüsselwörter:**

| Keyword | Bedeutung |
|---|---|
| `Given` | Ausgangszustand – was ist vor dem Test wahr? |
| `When` | Aktion – was tut der Nutzer? |
| `Then` | Erwartung – was soll danach gelten? |

> 💡 `Scenario Outline` + `Examples` ist ein mächtiges Muster:
> Einmal Ablauf beschreiben, mehrere Datensätze durchtesten.

---

## Schritt 11 – Step Definitions schreiben

Lege `steps/dokumentation.steps.ts` an.
Hier wird jeder Gherkin-Satz mit echtem TypeScript-Code verbunden:

```typescript
import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { PlaywrightHomePage } from "../pages/PlaywrightHomePage";

/**
 * Ab playwright-bdd v8 kommen Given/When/Then aus createBdd().
 * Das ermöglicht typsichere Fixtures und bessere IDE-Unterstützung.
 */
const { Given, When, Then } = createBdd();

// ── GIVEN ────────────────────────────────────────────────

Given("ich die Playwright-Startseite öffne", async ({ page }) => {
  const startseite = new PlaywrightHomePage(page);
  await startseite.besuchen();
  // { page } wird automatisch von Playwright injiziert (Fixture Injection)
  // Du musst den Browser nicht selbst öffnen oder schließen
});

// ── WHEN ─────────────────────────────────────────────────

When("ich auf {string} klicke", async ({ page }, linkText: string) => {
  // {string} ist ein Cucumber-Ausdruck:
  // Er matcht den Text in Anführungszeichen aus der .feature-Datei
  // und übergibt ihn hier als Parameter linkText
  const startseite = new PlaywrightHomePage(page);
  await startseite.linkKlicken(linkText);
});

// ── THEN ─────────────────────────────────────────────────

Then(
  "sehe ich den Seitentitel {string}",
  async ({ page }, erwarteterTitel: string) => {
    // toContainText() wartet automatisch, bis der Text erscheint (auto-wait)
    // Kein manuelles "sleep" oder "wait" nötig
    await expect(page.locator("h1")).toContainText(erwarteterTitel);
  }
);

Then("enthält die URL {string}", async ({ page }, teilUrl: string) => {
  await expect(page).toHaveURL(new RegExp(teilUrl));
});
```

> **Wichtig:** Der Text im Step (`"ich auf {string} klicke"`) muss **exakt** zum
> Gherkin-Satz passen – abgesehen vom `{string}`-Platzhalter.

---

## Schritt 12 – .gitignore anlegen

Lege `.gitignore` im Projektstamm an:

```
node_modules/
dist/
.features-gen/
playwright-report/
test-results/
.env
```

> `.features-gen/` ist auto-generiert und gehört nicht ins Git.

---

## Schritt 13 – Testdateien generieren

```bash
npm run bddgen
```

**Was passiert jetzt?**
`bddgen` liest deine `.feature`-Dateien, verbindet sie mit den Step Definitions
und generiert reguläre Playwright-Testdateien in `.features-gen/`.

Öffne `.features-gen/features/dokumentation.feature.spec.js` und schau sie an –
das ist normales Playwright, das du direkt wiedererkennen wirst.

> Du wirst diesen Ordner in deinem übernommenen Projekt wahrscheinlich auch finden!

---

## Schritt 14 – Tests ausführen

```bash
# Alle Tests im Headless-Modus (kein Browser-Fenster)
npm test

# Mit sichtbarem Browser – gut zum Verständnis
npm run test:headed

# Interaktiver UI-Modus – empfohlen zum Lernen und Debuggen
npm run test:ui
```

> Im **UI-Modus** kannst du jeden Test einzeln starten, Schritt für Schritt
> durchklicken und den Browser live beobachten.

---

## Schritt 15 – Report anschauen

```bash
npm run report
```

Playwright öffnet einen HTML-Report im Browser mit:
- Status jedes Tests (bestanden / fehlgeschlagen)
- Screenshots bei Fehlern
- Trace-Aufzeichnung (wenn `trace: "on-first-retry"` anschlägt)

---

## Was du jetzt gelernt hast

```
.feature (Gherkin)
    ↓  beschreibt Verhalten in Sprache
Step Definitions (.ts)
    ↓  verbinden Sätze mit Playwright-Code
bddgen
    ↓  generiert .spec.js Dateien in .features-gen/
playwright test
    ↓  führt die generierten Tests im Browser aus
HTML-Report
    ↓  zeigt Ergebnisse, Screenshots, Traces
```

---

## Häufige Fehler und Lösungen

**„Step not found"**
Der Text in `Given(...)` stimmt nicht exakt mit dem Gherkin-Satz überein.
Groß-/Kleinschreibung und Leerzeichen zählen!

**„bddgen: command not found"**
`npm install` wurde nicht ausgeführt oder ist fehlgeschlagen.

**Test schlägt fehl / Timeout**
→ `npm run test:headed` ausführen – so siehst du was der Browser macht
→ Alternativ: `npx playwright test --debug` für Schritt-für-Schritt-Debugging

**`.features-gen/` fehlt**
→ `npm run bddgen` ausführen – dieser Ordner wird immer erst generiert

---

## Nächste Schritte

Sobald das Lernprojekt läuft, kannst du folgendes auf das übernommene Projekt übertragen:

1. Wie sind `.feature`-Dateien und `steps/` dort strukturiert?
2. Welche `baseURL` steht in `playwright.config`?
3. Gibt es ein Skript in `package.json`, das `bddgen` aufruft?
4. Welche Browser-Projekte sind konfiguriert?

Mit diesem Wissen kannst du das unbekannte Projekt gezielt erkunden – statt im Dunkeln zu tappen.