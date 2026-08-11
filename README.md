# Alternate-Day Fasting Tracker

A lightweight, privacy-first web app for tracking alternate-day fasting sessions (designed with **40+ hour fasts** in mind), plus weight and BMI monitoring — all in a single self-contained `index.html`.

<img width="1440" height="816" alt="adfts" src="https://github.com/user-attachments/assets/0d05adb1-281f-471e-8b5e-d2808e5c7935" />

This project is a single HTML file — open it in any modern browser and start tracking immediately. All data is saved locally in your browser.


<img width="1408" height="911" alt="adft1" src="https://github.com/user-attachments/assets/1b9fd840-5cfe-4446-9fad-3387a38ad556" />
<img width="1409" height="826" alt="adft2" src="https://github.com/user-attachments/assets/71f4206f-3e5b-41a9-82dc-d5653fd44556" />


## Features

- **Log fasting sessions** with custom calendar + 24h time pickers (or type manually — dates and times auto-format as you type)
- **40h+ fasting support** — durations are computed from real start/end datetimes, so multi-day fasts (24h, 40h, 48h) are calculated correctly
- **Weight & BMI tracking** — BMI is recomputed automatically whenever your height changes
- **Progress overview** — start weight, target weight, current weight, and % progress toward your goal
- **Interactive charts** — weight, BMI, and fasting duration trends (Chart.js), with date + time labels so consecutive sessions never overlap
- **Collapsible sections** — remember their open/closed state between visits
- **Data persistence** — everything is saved locally in your browser (`localStorage`); no accounts, no server, no tracking
- **Export / Import** — back up or move your data as JSON, with format versioning so future changes are detected
- **Works fully offline** — Chart.js is bundled locally

## Getting Started

There is nothing to install or build.

1. Download this repository (or just the `index.html` and `chart.min.js` files).
2. Double-click `index.html` — it opens directly in any modern browser.
3. (Optional) Host it for free on GitHub Pages, Netlify, Vercel, or any static file server.

## Linux AppImage

For Linux users who prefer a native-feeling desktop app, a packaged **AppImage** is available in the GitHub Releases page:

- **`FastingTracker-1.0.0.AppImage`** — a self-contained desktop build. It wraps the same `index.html` in a lightweight Electron shell, so it runs fully offline with no server or browser needed.
- **Run it** by double-clicking the file (KDE/GNOME) or `./FastingTracker-1.0.0.AppImage` in a terminal. On KDE Plasma the window is automatically associated with its desktop entry (`~/.local/share/applications/alternate-day-fasting-tracker.desktop`), so it gets a proper taskbar/Alt-Tab icon and a launcher in the app menu. If the icon doesn't appear, refresh the menu cache with `kbuildsycoca6`.
- **Data** is saved in Electron's user-data directory (`~/.config/Alternate Day Fasting Tracker`) rather than the browser, but otherwise behaves exactly like the browser version — export/import still works the same.
- **Troubleshooting** — if it won't run, install FUSE support with `sudo dnf install fuse-libs`, or launch with `./FastingTracker-1.0.0.AppImage --appimage-extract-and-run`.

## Usage

1. **Goal Settings** — set your start weight, target weight, and height.
2. **Log Fasting Session** — pick start and end dates/times and enter your weight at the end of the fast. Click **Add Session**.
3. **Fasting Sessions Log** — review, export, import, or delete your sessions.
4. **Progress Charts** — track your weight, BMI, and fasting duration over time.

## File Structure

```
.
├── index.html                       # The entire app (HTML, CSS, JavaScript)
├── chart.min.js                     # Vendored Chart.js 3.9.1 (MIT licensed)
├── favicon.svg / favicon.png        # App icons
└── FastingTracker-1.0.0.AppImage    # Linux desktop build (Electron wrapper; also on Releases)
```

## Data & Privacy

- All data stays **on your device** in the browser's `localStorage`.
- Use **Export Data** to save a JSON backup (the file is timestamped and includes a format `version` field).
- Use **Import Data** to restore or transfer data between devices/browsers.
- Clearing browser site data or using the **Clear All** button deletes everything permanently.

## Development Notes

The app validates input on entry (sensible weight ranges, end time must be after start time) and escapes all imported data before rendering to keep it safe from malformed files. Both inline script blocks are plain ES6 — no build step required.

## License

MIT
