<p align="center">
  <img src="src/icons/logo.svg" width="144" height="144" alt="PokerWallet-Logo: ein roter Pokerchip mit Pik-Symbol auf einer grünen Geldbörse">
</p>

<h1 align="center">PokerWallet</h1>

<p align="center">
  <a href="README.md">English</a> · <b>Deutsch</b>
</p>

<p align="center">
  <b>Chips statt Bargeld. Offline-Geldbörse für Texas Hold'em mit bis zu 4 Spielern.</b><br>
  Eine Open-Source-Web-App, die im Browser lebt, sich auf jedem Gerät installieren lässt<br>
  und Blinds, Side-Pots sowie Auszahlungen übernimmt — ohne Konto, ohne Werbung, ohne Tracking. 🃏
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/Lizenz-Apache%202.0-blue.svg" alt="Lizenz: Apache 2.0"></a>
  <img src="https://img.shields.io/badge/PWA-installierbar-5A0FC8?logo=pwa&logoColor=white" alt="Installierbare PWA">
  <img src="https://img.shields.io/badge/funktioniert-offline-0D9488" alt="Funktioniert offline">
  <img src="https://img.shields.io/badge/Werbung%20%26%20Tracking-keins-0F766E" alt="Keine Werbung, kein Tracking">
  <img src="https://img.shields.io/badge/Laufzeit--Abh%C3%A4ngigkeiten-0-2563EB" alt="Keine Laufzeit-Abhängigkeiten">
  <img src="https://img.shields.io/badge/Spieler-2%E2%80%934-0F766E" alt="2 bis 4 Spieler">
</p>

<p align="center">
  <a href="https://paypal.me/ChristianPlagens"><img src="https://img.shields.io/badge/PayPal-spenden-00457C?logo=paypal&logoColor=white" alt="Über PayPal spenden"></a>
</p>

<p align="center">
  <img src="docs/screenshots/table-wide.png" width="560" alt="PokerWallet auf einem breiten Bildschirm: vier Spieler am Tisch mit Chips, Dealer-Button, Blinds und Pot">
  <img src="docs/screenshots/table-narrow.png" width="167" alt="Dieselbe Tischansicht auf einem Handy">
</p>

---

## Zur App

**👉 [cplagens.github.io/pokerwallet](https://cplagens.github.io/pokerwallet/)**

Öffne den Link in einem aktuellen Browser und leg los, ohne Download und ohne Konto. Handy oder
Tablet in die Mitte des Tischs legen und mit echten Karten spielen. Als App behalten: oben auf
**Installieren** tippen (auf iPhone und iPad über **Teilen → Zum Home-Bildschirm**). Nach dem ersten
Besuch läuft alles komplett offline.

## Warum diese App?

Karten sind da, Freunde sitzen am Tisch, aber die Pokerchips fehlen. Die meisten Chip-Apps sind
überladen, wollen ein Konto oder zeigen Werbung zwischen den Händen. Diese App bleibt schlicht im
Hintergrund.

- 💸 **Kostenlos. Alles.** Kein Premium-Abo, keine Werbung, keine Bezahlschranke.
- 🔒 **Privat.** Kein Server, kein Konto. Euer Spiel bleibt lokal auf diesem Gerät.
- ✈️ **Offline.** Spielen im Zug, auf der Hütte oder überall ohne Netz.
- 📲 **Als App installierbar.** Android, iPhone, iPad, Windows, macOS, Linux und ChromeOS.
- ⚡ **Keine Abhängigkeiten.** Reines HTML, CSS und JavaScript — startet sofort.

## Was die App kann

### Am Tisch

- 👥 **2 bis 4 Spieler** mit eigenen Namen, Chip-Farben, Startkapital, Small Blind und Big Blind
- 🔘 **Dealer-Button & Blinds automatisch**, inklusive Heads-up-Regel (Dealer zahlt Small Blind) und kurzer Blinds bei wenig Chips
- 💰 **Schnelles Setzen pro Spieler:** Sitz antippen für Passen, Checken, Mitgehen, Min-Raise, ½ Pot, Pot, All-in oder freien Betrag
- 🃏 **Setzrunden:** Preflop, Flop, Turn und River mit klarem Pot und aktuellem Rundeneinsatz
- 🏆 **Gewinner wählen & Side-Pots:** einfach antippen, wer die Runde gewonnen hat — mehrere Gewinner teilen den Pot (Restchips links vom Dealer), Side-Pots bei All-in werden automatisch berechnet und nicht mitgegangene Einsätze gehen zurück
- 👆 **Gewinn durch Passen mit einem Tipp:** wenn alle anderen passen, geht der Pot direkt an den letzten verbliebenen Spieler

<p align="center">
  <img src="docs/screenshots/setup-narrow.png" width="220" alt="Spieleinrichtung mit vier Spielern, Startkapital und Blinds">
  <img src="docs/screenshots/award-narrow.png" width="220" alt="Gewinnerauswahl mit Hauptpot und wählbaren Spielern">
</p>

### Komfortfunktionen

- ↶ **Jeden Schritt rückgängig machen** (bis zu 200 Aktionen), falls jemand danebentippt
- ☰ **Verlauf** mit Uhrzeiten, Pot-Größen, Gewinn/Verlust pro Hand und Nachkäufen
- 🔄 **Nachkaufen (Rebuy)** für ausgeschiedene Spieler zwischen Händen sowie **Hand abbrechen** (alle Einsätze zurück)
- ⚙️ **Anpassungen im laufenden Spiel:** Blinds, Namen und Chips zwischen zwei Händen ändern
- 🌍 **Deutsch und Englisch:** folgt der Gerätesprache und lässt sich in den Einstellungen umschalten
- 📱 **Hoch- und Querformat**, ausgelegt für ein gemeinsames Gerät auf dem Tisch

## So funktioniert's

```mermaid
flowchart LR
  S["src/<br/>statische Web-App"] --> G[GitHub Pages]
  G -->|HTML · CSS · JS| B[Dein Browser]
  B --> C[(Offline-Speicher<br/>Service Worker)]
  B --> L[(Spielstand<br/>nur im localStorage)]
```

Die gesamte App besteht aus wenigen statischen Dateien, die direkt aus `src/` über GitHub Pages
ausgeliefert werden. Kein Backend, kein Build-Schritt nötig, keine externen Anfragen.

## Datenschutz und Sicherheit

- **Nichts, was abfließen kann:** kein Server, kein Konto, keine Cookies, keine Statistik, keine fremden Skripte oder Schriften.
- **Deine Daten, dein Gerät:** Spielstand und Verlauf liegen ausschließlich im `localStorage` (`pokerwallet.v1`) deines Browsers.
- **Abgesichert:** strenge Content Security Policy (`default-src 'none'`), `no-referrer` und kein `innerHTML`.
- **Gehärtete CI:** GitHub Actions auf Commit-SHAs gepinnt, Dependabot aktiv, Unit-Tests laufen vor jedem Deploy.

Details: [PRIVACY.md](PRIVACY.md). Sicherheitslücke gefunden? Bitte vertraulich melden: [SECURITY.md](SECURITY.md).

## Entwicklung

Reines HTML, CSS und JavaScript-Module. Kein Framework, keine Abhängigkeiten. Node.js ≥ 22 für die
eingebauten Tests und den lokalen Server:

```bash
npm test             # Unit-Tests der Spiellogik ausführen (node --test)
npm run dev          # src/ lokal unter http://localhost:8080 starten
```

| Pfad | Inhalt |
|---|---|
| `src/game.js` | Reine Texas-Hold'em-Wallet- und Side-Pot-Logik (ohne DOM) |
| `src/app.js` | Oberfläche, Dialoge, Undo-Verlauf, `localStorage` und PWA-Installation |
| `src/i18n.js` | Deutsche und englische Texte |
| `src/sw.js` | Cache-first Service Worker für den Offline-Betrieb |
| `test/game.test.mjs` | Unit-Tests für Blinds, Setzen, Side-Pots, Split-Pots und Rebuys |
| [CHANGELOG.md](CHANGELOG.md) | Versionsverlauf |
| [PRIVACY.md](PRIVACY.md) | Datenschutzhinweise (Englisch) |
| [SECURITY.md](SECURITY.md) | Sicherheitslücken melden (Englisch) |

## Unterstützen

PokerWallet ist und bleibt kostenlos. Wenn die App euren nächsten Pokerabend rettet, kannst du Danke sagen:

- 💙 [PayPal](https://paypal.me/ChristianPlagens)
- ⭐ Dem Repository einen Stern geben, Fehler melden oder Verbesserungen vorschlagen

Spenden schaltet nichts frei. Alle bekommen alles.

## Lizenz

[Apache License 2.0](LICENSE).
