# Changelog

All notable changes to PokerWallet. Format: [Keep a Changelog](https://keepachangelog.com/), versions: [SemVer](https://semver.org/).

## [1.0.0] - 2026-12-20

### Added

- Game setup for 2 to 4 players with names, starting stack, small and big blind
- Table view with stacks, dealer button, blinds and the pot; works in portrait and landscape
- Betting per player: fold, check, call, min raise, ½ pot, pot, all-in and any amount
- Betting rounds Preflop, Flop, Turn and River
- Payout: tap the winner; several winners split the pot; side pots for all-in players are computed automatically, uncalled bets go back
- One tap pays the pot when everyone else folded
- Undo for every step, hand history, rebuy for busted players, cancel a hand with bets returned
- Settings: blinds, names, chips between hands, language (German, English)
- Offline after the first visit, installable as an app (PWA); data stays in the browser (localStorage)
