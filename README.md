# 🛡️ Stake Casino Blocker

> A lightweight Manifest V3 browser extension that blocks the Casino portion of Stake across all mirror domains while preserving full Sportsbook/Parlay functionality.

![Extension Screenshot](Screenshot%202026-07-04%20053110.png)

---

## 🌐 Supported Domains (24)

| 🔗 Main Sites | 🔗 Mirror TLDs | 🔗 Numeric Mirrors |
|---------------|----------------|-------------------|
| stake.com | stake.mba | stake1017.com |
| stake.us | stake.games | stake1021.com |
| stake.bet | stake.pet | stake1022.com |
| | stake.krd | stake1038.com |
| | stake.ceo | stake1039.com |
| | stake.bz | stake1069.com |
| | staketr.com | stake1070.com |
| | stake.jp | stake1073.com |
| | stake.ac | stake3017.com |
| | | stake3018.com |
| | | stake3039.com |
| | | stake3097.com |

---

## 📥 Installation

### Chrome / Edge / Brave / Opera

1. Open `chrome://extensions/`
2. Enable **Developer Mode** (toggle top-right)
3. Click **"Load unpacked"**
4. Select this project folder
5. Done! No configuration needed.

### Firefox

1. Open `about:debugging#/runtime/this-firefox`
2. Click **"Load Temporary Add-on"**
3. Select the `manifest.json` file

---

## 🚀 How It Works

### Three-Layer Defense

| Layer | What | When | How |
|-------|------|------|-----|
| **1. CSS** | Hide casino links | Before page paint | `display: none !important` injected at `document_start` |
| **2. DOM** | Remove casino elements | On mutation / interval | `MutationObserver` + 25ms purge loop |
| **3. URL** | Redirect casino paths | Before navigate + SPA | `declarativeNetRequest` + `webNavigation` + `pushState` monkeypatch |

### Event Interception

Captures casino link clicks at the **capture phase** before the SPA framework can process them:

- `mousedown` / `click` / `pointerdown` / `touchstart`
- `preventDefault()` + `stopImmediatePropagation()` + hard redirect
- Keyboard navigation (`Enter`/`Space`) also blocked

All redirects stay on the **same domain** — `stake.bet/casino` → `stake.bet/sports/`

---

## 🧪 Testing

| Action | Expected Result |
|--------|----------------|
| Visit `stake.bet/casino/home` | Redirects to `stake.bet/sports/` |
| Click "Casino" in sidebar | Redirects to `/sports/` |
| Click "Slots" in nav menu | Redirect blocked |
| Type casino URL manually | Redirected before page loads |
| Use sportsbook | Fully functional — no changes |

---

## 📁 File Structure

```
stake-sort/
├── manifest.json         # Manifest V3 config (24 domains)
├── background.js         # Service worker — DNR rules + webNavigation
├── content.js            # Core engine — observer + interception + purging
├── styles.css            # CSS paint-level blocking
├── popup.html            # Extension popup with stats
├── Screenshot*.png       # Demo screenshot
└── README.md             # This file
```

---

## 🧰 Technical Stack

- **Manifest**: V3
- **Runtime**: Service Worker + Content Script
- **Permissions**: `tabs`, `webNavigation`, `storage`, `declarativeNetRequest`
- **Blocking**: 168 `declarativeNetRequest` rules (24 domains × 7 casino paths)
- **Monitoring**: 25ms interval + MutationObserver + 4 event types
- **Detection**: Href matching + text content scanning + data attributes + case-insensitive

---

## 🚨 Edge Cases Handled

- Casino links inside SPA navigation menus
- Dynamically rendered casino elements
- Keyboard navigation / screen reader clicks
- Tab visibility changes (user switching back)
- Extension updates (rules cleaned up and re-registered)
- All known mirror / alias domains

---

## 🤝 License

MIT — free to use, modify, and distribute.
