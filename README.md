<p align="center">
  <img src="src/icons/logo.svg" width="144" height="144" alt="PokerWallet logo: a red poker chip with a spade on a green wallet">
</p>

<h1 align="center">PokerWallet</h1>

<p align="center">
  <b>English</b> · <a href="README.de.md">Deutsch</a>
</p>

<p align="center">
  <b>Chips instead of cash. Offline Texas Hold'em wallet for up to 4 players.</b><br>
  An open-source web app that lives in your browser, installs on any device,<br>
  handles blinds, side pots and payouts — no account, no ads, no tracking. 🃏
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache%202.0-blue.svg" alt="License: Apache 2.0"></a>
  <img src="https://img.shields.io/badge/PWA-installable-5A0FC8?logo=pwa&logoColor=white" alt="Installable PWA">
  <img src="https://img.shields.io/badge/works-offline-0D9488" alt="Works offline">
  <img src="https://img.shields.io/badge/ads%20%26%20tracking-none-0F766E" alt="No ads, no tracking">
  <img src="https://img.shields.io/badge/runtime%20dependencies-0-2563EB" alt="Zero runtime dependencies">
  <img src="https://img.shields.io/badge/players-2%E2%80%934-0F766E" alt="2 to 4 players">
</p>

<p align="center">
  <a href="https://paypal.me/ChristianPlagens"><img src="https://img.shields.io/badge/PayPal-donate-00457C?logo=paypal&logoColor=white" alt="Donate via PayPal"></a>
</p>

<p align="center">
  <img src="docs/screenshots/table-wide.png" width="560" alt="PokerWallet on a wide screen: four players around the table with stacks, dealer button, blinds and the pot">
  <img src="docs/screenshots/table-narrow.png" width="167" alt="The same table view on a phone">
</p>

---

## Get the app

**👉 [cplagens.github.io/pokerwallet](https://cplagens.github.io/pokerwallet/)**

Open the link in any modern browser and start playing, no download and no account needed. Put the
phone or tablet in the middle of the table and deal real cards. To keep it as an app, tap
**Install** in the top bar (or use **Share → Add to Home Screen** on iPhone and iPad). It works
completely offline after the first visit.

## Why this app?

You have a deck of cards and friends around the table, but no poker chips. Most chip-counter apps
are cluttered, want an account or show ads between hands. This one stays out of the way.

- 💸 **Free. All of it.** No premium tier, no ads, no paywall.
- 🔒 **Private.** No server, no account. Your game stays in your browser on this device.
- ✈️ **Offline.** Play on a train, at a cabin, or anywhere without reception.
- 📲 **Installable as an app.** Android, iPhone, iPad, Windows, macOS, Linux and ChromeOS.
- ⚡ **Zero dependencies.** Plain HTML, CSS and JavaScript — loads in an instant.

## Features

### At the table

- 👥 **2 to 4 players** with custom names, chip colors, starting stack, small blind and big blind
- 🔘 **Automatic dealer button & blinds**, including heads-up rules (dealer posts small blind) and short-stack blinds
- 💰 **Fast betting per player:** tap a seat to fold, check, call, min raise, ½ pot, pot, all-in or enter any amount
- 🃏 **Betting rounds:** Preflop, Flop, Turn and River with clear pot and per-round bet display
- 🏆 **Winner payout & side pots:** tap who won the hand — multiple winners split the pot (odd chips go left of the dealer), all-in side pots are calculated automatically, and uncalled bets return to the bettor
- 👆 **One-tap fold win:** when everyone else folds, one tap awards the pot to the last player standing

<p align="center">
  <img src="docs/screenshots/setup-narrow.png" width="220" alt="Game setup screen with four players, starting stack and blinds">
  <img src="docs/screenshots/award-narrow.png" width="220" alt="Winner selection dialog showing the main pot and selectable winners">
</p>

### Quality of life

- ↶ **Undo every step** (up to 200 actions) in case someone mis-tapped
- ☰ **Hand history** with timestamps, pot sizes, chip deltas and rebuys
- 🔄 **Rebuy** for busted players between hands, plus **cancel hand** to return all bets
- ⚙️ **Mid-game adjustments:** change blinds, player names, or stacks between hands
- 🌍 **German and English UI:** follows your device language and can be switched in settings
- 📱 **Portrait and landscape** layout designed for one shared screen on the table

## How it works

```mermaid
flowchart LR
  S["src/<br/>static web app"] --> G[GitHub Pages]
  G -->|HTML · CSS · JS| B[Your browser]
  B --> C[(Offline cache<br/>Service Worker)]
  B --> L[(Game state<br/>localStorage only)]
```

The entire app is a handful of static files deployed straight from `src/` to GitHub Pages. No
backend, no build step required to run, no external requests.

## Privacy and security

- **Nothing to leak:** no server, no account, no cookies, no analytics, no third-party scripts or fonts.
- **Your data, your device:** the current table and history live in `localStorage` (`pokerwallet.v1`) on your device only.
- **Locked down:** strict Content Security Policy (`default-src 'none'`), `no-referrer`, and no `innerHTML`.
- **Hardened CI:** GitHub Actions pinned to commit SHAs, Dependabot enabled, unit tests run before every deploy.

Details: [PRIVACY.md](PRIVACY.md). Found a vulnerability? Please report it privately: [SECURITY.md](SECURITY.md).

## Development

Plain HTML, CSS and JavaScript modules. No framework, no dependencies. Node.js ≥ 22 for running the
built-in test runner and local dev server:

```bash
npm test             # run unit tests for the game logic (node --test)
npm run dev          # serve src/ locally on http://localhost:8080
```

| Path | Content |
|---|---|
| `src/game.js` | Pure Texas Hold'em wallet & side-pot logic (no DOM) |
| `src/app.js` | UI, dialogs, undo stack, `localStorage` persistence and PWA install |
| `src/i18n.js` | German and English translations |
| `src/sw.js` | Cache-first Service Worker for offline play |
| `test/game.test.mjs` | Unit tests for blinds, betting, side pots, split pots and rebuys |
| [CHANGELOG.md](CHANGELOG.md) | Release history |
| [PRIVACY.md](PRIVACY.md) | Privacy statement |
| [SECURITY.md](SECURITY.md) | Reporting vulnerabilities |

## Support

PokerWallet is and stays free. If it saves your next poker night, you can say thanks:

- 💙 [PayPal](https://paypal.me/ChristianPlagens)
- ⭐ Star the repository, report bugs or suggest improvements

Donating unlocks nothing. Everyone gets everything.

## License

[Apache License 2.0](LICENSE).
