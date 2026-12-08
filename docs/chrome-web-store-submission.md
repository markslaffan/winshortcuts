# Chrome Web Store Submission — Win Keys 1.2.0

Reference answers for the Chrome Web Store developer dashboard.

**Upload file:** `.output/win-keys-1.2.0-chrome.zip`

---

## Store listing tab

**Item name** (from manifest, 36/45 chars)

```
Win Keys — Windows 11 Shortcut Guide
```

**Summary** (115/132 chars)

```
Search 213 Windows 11 and PowerToys keyboard shortcuts instantly, with a random pick every time you open the popup.
```

**Category:** `Productivity`
**Language:** `English (United States)`

**Detailed description**

```
Win Keys is a fast, offline reference for Windows 11 keyboard shortcuts.

Open the toolbar popup and the search box is ready to type. Every time it opens you also get a random shortcut, so you can learn something new without searching.

FEATURES
• Instant search by action, description, app context, keyword, category, key name (win, ctrl, left) or symbol (⊞, ←)
• 213 curated Windows 11 shortcuts across 11 categories: Essentials, Window Management & Snap, Virtual Desktops, File Explorer, Taskbar & Start, System & Settings, Text Editing, Accessibility, Screenshots & Game Bar, Security & Power, and PowerToys
• 61 documented Microsoft PowerToys defaults covering 18 utilities, each labelled with its utility
• Show or hide PowerToys shortcuts with a remembered header toggle
• See where each shortcut applies — Any app, File Explorer, Desktop, Taskbar, Settings, and more
• Category filters and full keyboard navigation
• One-click copy of any key combination
• Expand to a full tab for a roomier, multi-column reference
• Light and dark themes follow your system
• Works fully offline — no account, no tracking, no network requests

All shortcut data ships inside the extension. Descriptions are condensed and rephrased from Microsoft's public Windows and PowerToys documentation, and each shortcut links to its source.

PowerToys shortcuts require Microsoft PowerToys to be installed and the relevant utility to be enabled.

Win Keys is not affiliated with or endorsed by Microsoft. Windows, PowerToys, and related names are trademarks of Microsoft Corporation.
```

**Homepage URL**

```
https://github.com/markslaffan/winshortcuts
```

**Support URL**

```
https://github.com/markslaffan/winshortcuts/issues
```

**Graphics**

- Store icon: `public/icons/icon-128.png` (already exists)
- Screenshots: 1280x800 (or 640x400), up to 5 — not yet created, see suggestions below
- Small promo tile: 440x280 (optional)
- Marquee promo tile: 1400x560 (optional)

Suggested screenshot captions:

1. `Search 213 shortcuts as you type` — popup with search + random card
2. `See where each shortcut works` — results showing File Explorer / Desktop / Taskbar tags
3. `Expand to a full reference` — full tab, multi-column
4. `Copy any combination in one click` — highlighted copy action
5. `Light and dark themes` — dark mode popup

---

## Privacy practices tab

**Single purpose description**

```
Win Keys has one purpose: to let users look up Windows 11 keyboard shortcuts. It shows a searchable, offline reference of shortcut combinations with descriptions and contexts, lets users filter by category, and copies a selected key combination to the clipboard. It does not modify web pages, inject content scripts, or perform any other function.
```

**Permission justification — `storage`**

```
Used only to remember local interface preferences: the ID of the last random shortcut shown, so the same shortcut is not displayed twice in a row, and whether Microsoft PowerToys shortcuts are visible. The values are stored locally with chrome.storage.local, contain no personal or browsing data, and are never transmitted.
```

**Permission justification — `clipboardWrite`**

```
Used only when the user clicks a shortcut or presses Enter, to copy that shortcut's key combination (for example, "Win + Left arrow") to the clipboard so it can be pasted into another application. The extension never reads clipboard contents and never transmits them.
```

**Are you using remote code?** → `No`

```
No. All HTML, CSS, JavaScript, icons, and shortcut data are packaged inside the extension. It loads no remote scripts and makes no network requests.
```

**Data usage checkboxes** → leave all unchecked (no data types collected or transmitted). The only stored values are local app state (`lastRandomId` and `showPowerToys`), which are not personal data.

**Privacy policy URL**

```
https://markslaffan.github.io/winshortcuts/privacy.html
```

**Limited Use certification** → check all three confirmations (not sold, not used for unrelated purposes, not used for creditworthiness). The policy already includes a Limited Use section.

---

## Distribution tab

- **Visibility:** Public
- **Regions:** All regions
- **Pricing:** Free
- **Mature content:** No
- No in-app purchases, no ads

---

## Notes

Using "Windows 11" in the item name can occasionally trigger a trademark review. It is descriptive/fair use and the description includes a Microsoft disclaimer, so it will likely pass. If it is rejected on those grounds, change the name in `wxt.config.ts` to something like `Win Keys — Keyboard Shortcut Guide`, rebuild, and re-upload.
