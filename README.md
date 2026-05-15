# tabctl

Lightweight Chrome extension for managing developer tabs. Group by project, save sessions, quick-switch.

## Features

- **Tab Grouping by Domain** -- See all open tabs organized by website, instantly
- **Session Save/Restore** -- Save your current tab layout and restore it later (keeps last 10 sessions)
- **Close Duplicates** -- One click to remove all duplicate tabs in the current window
- **Auto-Grouping** -- Background service worker automatically groups tabs by project category (dev, docs, social, AI, work)
- **Quick Search** -- Filter tabs by title or URL
- **Dark Theme** -- Easy on the eyes, built for long coding sessions
- **Zero Dependencies** -- Pure HTML/CSS/JS, no frameworks, no build step

## Install

1. Clone or download this repo
2. Open Chrome and go to `chrome://extensions`
3. Enable **Developer mode** (top right toggle)
4. Click **Load unpacked**
5. Select the `tabctl` folder
6. The extension icon appears in your toolbar -- click to open

## Screenshots

_Coming soon_

## Project Structure

```
tabctl/
├── manifest.json        # Chrome Extension manifest v3
├── src/
│   ├── popup.html       # Popup UI
│   ├── popup.css        # Dark theme styles
│   ├── popup.js         # Popup logic (grouping, sessions, dedup)
│   ├── background.js    # Service worker for auto-grouping
│   └── utils.js         # Helper functions
├── icons/
│   └── icon.svg         # Extension icon
├── LICENSE              # MIT
└── README.md
```

## How It Works

**Popup** lists all tabs in the current window, grouped by domain. Click a tab to switch to it, or use the close button to remove it.

**Auto-grouping** runs in the background. When a tab finishes loading, the service worker checks its URL against known project keywords and assigns it to a Chrome tab group with a color label.

**Sessions** are stored in `chrome.storage.local`. Save captures all tab URLs; restore opens them in new tabs.

## License

MIT
