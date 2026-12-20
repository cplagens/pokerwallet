# Security policy

PokerWallet runs entirely in the browser. It has no server, no accounts and no player data in the
cloud.

## Supported versions

Only the version currently deployed on GitHub Pages (the `main` branch) receives fixes. Installed
apps update automatically via the service worker when online.

## Reporting a vulnerability

**Please don't open a public issue.** Report privately through GitHub:
**Security → Report a vulnerability** in this repository:
<https://github.com/cplagens/pokerwallet/security/advisories/new>

Please include what you found, how to reproduce it (browser, OS, steps or proof of concept), and the
expected impact. English or German are both fine.

## In scope

- the app (`src/`): XSS, CSP bypasses, service worker or cache issues, data leaks to third parties
- workflows (`.github/`): supply chain, token permissions

## Out of scope

- reports from automated scanners without a demonstrated impact
- missing HTTP headers that GitHub Pages cannot set (the app uses a CSP `<meta>` tag instead)
- problems in browsers or operating systems themselves
