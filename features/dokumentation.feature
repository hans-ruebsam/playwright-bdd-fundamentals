# Feature beschreibt ein Thema / eine Funktion der Anwendung
Feature: Playwright Dokumentation erkunden
  Als Lernender
  möchte ich die Playwright-Website besuchen
  damit ich verstehe, wie Navigation und Assertions funktionieren

  # Szenario 1: Einfachster möglicher Test
  Scenario: Startseite aufrufen und Titel prüfen
    Given ich die Playwright-Startseite öffne
    Then ist die Seite erfolgreich geladen
                                   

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