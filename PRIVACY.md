# Privacy

**Short version:** PokerWallet has no account, no server-side storage, no analytics, no cookies and
no ads. Your game stays in your browser on your device.

This statement covers the app at <https://cplagens.github.io/pokerwallet/>. Forks that host their
own copy are responsible for their own deployment.

## What is stored, and where

Everything is stored **locally in your browser**, only on the device you use:

| What | Where | Why |
|---|---|---|
| Current game, player names, stacks, blinds, language and hand history | `localStorage` (`pokerwallet.v1`) | so your table survives a reload or closing the tab |
| The app's own static files | Cache Storage (`pokerwallet-v…`) | so the app starts and runs offline |

Nothing of this is sent anywhere.

## What leaves your device

- **Nothing about your game.** Player names, stacks, hands and settings never leave your browser.
- **The app's own files.** The app loads its HTML, CSS, JavaScript and icons from GitHub Pages when
  you open or update it. Like any website, GitHub receives the technical data of these requests (IP
  address, browser, time). See
  [GitHub's privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).
  The app adds nothing to these requests and sends no referrer (`no-referrer`).
- **No third parties.** No CDN, no external fonts, no analytics, no trackers, no ads. A strict Content
  Security Policy (`default-src 'none'`) blocks connections to any other origin.

## Deleting your data

- In the app: open **Settings → New game** to replace the current table.
- In your browser: clear site data for `cplagens.github.io` to remove `localStorage` and the offline cache.

Since there is no server-side copy, there is nothing for us to delete or hand out on request.

## Donations

Donations go through PayPal. The repository only links to PayPal; the app itself does not load
PayPal code and learns nothing about whether or how much you donate. Donating unlocks nothing.

## Changes and contact

Changes to this statement are tracked in this repository's history. Questions: open an issue.
Security problems: please report them privately as described in [SECURITY.md](SECURITY.md).
