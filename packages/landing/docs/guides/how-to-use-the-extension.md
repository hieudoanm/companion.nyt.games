---
title: Using the extension
order: 10
---

# Using the extension

## What it styles

The extension targets exactly three NYT Games pages:

| Page           | URL                            | Result                                                |
| -------------- | ------------------------------ | ----------------------------------------------------- |
| Login          | `www.nytimes.com/games/login`  | Centered card with the Login and Create Account forms |
| Password reset | `www.nytimes.com/games/forgot` | Centered card with the Reset your password form       |
| Reset alias    | `www.nytimes.com/games/forget` | The same centered password-reset card                 |

Each gets the official NYT Games palette — `#ff6600` orange accents on the
`#f6f6ef` paper background — plus styled inputs, a small brand bar, a
footnote, and a subtle dark-mode variant.

## What it doesn't touch

Everything else on www.nytimes.com/games is left alone: the front page,
threads, `/newest`, `/ask`, jobs — the extension's content script matches
only those auth paths.

## Enable / disable

There is no toolbar popup — quick actions and the auto/light/dark theme
control live in the floating in-page widget. To disable the extension, remove
or disable it at `chrome://extensions` / `about:addons`. It makes **no
network requests** and runs **no remote code** — the stylesheet and widget are
bundled inside the extension.
