# Win Keys — Windows 11 Shortcut Guide

A small cross-browser extension for quickly looking up Windows 11 keyboard shortcuts.

![Win Keys reference view showing FancyZones results and the PowerToys toggle](docs/images/win-keys-reference.png)

- **Toolbar popup** with an autofocused search box and a random shortcut card every time it opens.
- **Expand to tab** for a roomier, multi-column full reference.
- Search by action, description, app context, keyword, category, key symbol (`⊞`, `←`) or key name (`win`, `ctrl`, `left`).
- Every result shows where it applies, such as **File Explorer**, **Desktop**, **Taskbar**, or **Any app**.
- **PowerToys shortcuts** across 18 utilities, labelled with their utility and hidden with one remembered header toggle.
- Category filters, keyboard navigation, and one-click copy of the key combination.
- Works **offline** — the shortcut data ships inside the extension and no network requests are made.
- One WXT/TypeScript codebase builds for **Chrome** and **Firefox** (Manifest V3 for both).

## Requirements

- Node.js 20+ and npm
- Python 3 only if you want to regenerate the icons

## Getting started

```bash
npm install
npm run dev:chrome     # Chrome/Chromium with hot reload
npm run dev:firefox    # Firefox with hot reload (uses web-ext)
```

Other useful commands:

```bash
npm test               # Vitest: search ranking + random selection
npm run typecheck      # tsc --noEmit (runs wxt prepare first)
npm run build          # production build for Chrome
npm run build:chrome   # same as above, explicit
npm run build:firefox  # production build for Firefox
npm run zip            # store-ready ZIPs in .output/
npm run icons          # regenerate public/icons/*.png
```

## Loading a production build manually

- **Chrome:** open `chrome://extensions`, enable *Developer mode*, choose *Load unpacked*, and select `.output/chrome-mv3/`.
- **Firefox:** open `about:debugging#/runtime/this-firefox`, choose *Load Temporary Add-on*, and select `.output/firefox-mv3/manifest.json`.

For a persistent Firefox dev install, `npm run dev:firefox` uses `web-ext run` with a temporary profile.

## Project layout

```
src/
├─ data/shortcuts.json        # curated Windows 11 dataset
├─ entrypoints/
│  ├─ popup/                  # toolbar popup
│  └─ reference/              # expand-to-tab full reference
├─ lib/
│  ├─ search.ts               # tokenisation, aliases, scoring
│  ├─ keyboard.ts             # canonical key ID to Windows label mapping
│  ├─ random.ts               # random pick without immediate repeats
│  ├─ storage.ts              # remembers last random shortcut and PowerToys toggle
│  └─ ui.ts                   # shared UI for popup + reference tab
├─ styles/app.css             # light/dark theme
└─ types.ts
public/icons/                 # 16/32/48/128 px icons
scripts/generate-icons.py     # dependency-free PNG icon generator
tests/                        # Vitest unit tests
```

## Shortcut data

The dataset in `src/data/shortcuts.json` is curated from Microsoft's [Keyboard shortcuts in Windows](https://support.microsoft.com/en-us/windows/keyboard-shortcuts-in-windows-dcc61a57-8ff0-cffe-9796-cb9706c75eec) reference, with additional shortcuts from [Windows keyboard shortcuts for accessibility](https://support.microsoft.com/en-us/accessibility/windows/windows-keyboard-shortcuts-for-accessibility) and the documented defaults in the [Microsoft PowerToys documentation](https://learn.microsoft.com/en-us/windows/powertoys/). Descriptions are condensed and rephrased rather than copied verbatim.

The categories are:

- Essentials
- Window Management & Snap
- Virtual Desktops
- File Explorer
- Taskbar & Start
- System & Settings
- Text Editing
- Accessibility
- Screenshots & Game Bar
- Security & Power
- PowerToys

Each record looks like:

```json
{
  "id": "win-left",
  "action": "Snap Window Left",
  "keys": ["win", "left"],
  "category": "window-management",
  "description": "Snap the active window to the left half of the screen.",
  "context": "Any app",
  "keywords": ["snap", "tile", "left"],
  "sources": ["https://support.microsoft.com/en-us/windows/keyboard-shortcuts-in-windows-dcc61a57-8ff0-cffe-9796-cb9706c75eec"]
}
```

- `keys` stores **canonical key IDs** (`win`, `ctrl`, `alt`, `shift`, `left`, `esc`, and so on) rather than display glyphs. The UI renders them as `Win`, `Ctrl`, `←`, and similar.
- `context` says where the shortcut applies, such as `File Explorer`, `Desktop`, `Settings`, `Taskbar`, or `Any app`; it is searchable and shown inline in results.
- `app` optionally names the associated app or utility, such as a PowerToys module, and is shown as a badge before the description.
- `keywords` improve search without cluttering the UI.
- `also` records an alternate key combination shown as a small hint.
- `sources` lists Microsoft documentation URLs supporting the shortcut; `notes` records caveats.
- Shortcuts can vary by app, keyboard layout, language, Windows version, and user settings. PowerToys shortcuts also require Microsoft PowerToys to be installed with the relevant utility enabled. The reference notes this too.

To update for a future Windows release, edit the JSON, adjust `meta.windows`, then run `npm test` and `npm run build`.

## Privacy & permissions

- `storage` — remembers the last random shortcut so it isn't shown twice in a row, and whether PowerToys shortcuts are visible. Both preferences stay on your device.
- `clipboardWrite` — copies a shortcut when you click a result or press Enter.
- No host permissions, analytics, remote scripts, or data collection. Firefox's `data_collection_permissions.required` is set to `["none"]`.
- The hosted privacy policy is at <https://markslaffan.github.io/winshortcuts/privacy.html>; its source is [`docs/privacy.html`](docs/privacy.html).

## Attribution

Shortcut information is derived from Microsoft's public Windows documentation. This project is not affiliated with or endorsed by Microsoft. "Windows" and related names are trademarks of Microsoft Corporation.

## Store packaging

`npm run zip` produces one ZIP per browser in `.output/`. Before submitting, add store screenshots of the popup and full reference tab, and use a listing description based on the feature list above.
