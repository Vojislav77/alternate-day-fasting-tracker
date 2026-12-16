# Alternate-Day Fasting Tracker

A modern, privacy-first **Alternate-Day Fasting (40h+), Weight & BMI Tracker** with a clean Windows 11 Fluent desktop look. Runs as a standalone portable Windows `.exe` (no installation required), a local web app, or the previous Linux AppImage release.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Electron](https://img.shields.io/badge/Desktop-Windows%2011%20Portable-11785b.svg)](electron-builder.json)
[![React + TypeScript](https://img.shields.io/badge/React-TypeScript-c27803.svg)](package.json)

## Screenshots

### Light Mode (Default)

![ADF Tracker Light Mode](docs/screenshot-light.png)

### Dark Mode

![ADF Tracker Dark Mode](docs/screenshot-dark.png)

### Analytics & Trends

![ADF Tracker Analytics](docs/screenshot-analytics.png)

## Features

- **Windows 11 Fluent Desktop Look** – NavigationView sidebar layout, warm-neutral Mica surfaces, botanical emerald and amber accents, custom thin scrollbars, crisp modern app icon, and instant **Light / Dark** mode toggle.
- **40h+ Alternate-Day Fasting Focus** – Durations are computed from real start and end datetimes so multi-day fasts (36h, 40h, 44h, 48h+) are always calculated accurately, with one-click `+36h`, `+40h`, `+44h`, and `+48h` end-time presets.
- **Custom Calendar & 24h Time Pickers** – Pick dates and times visually or type directly with automatic `dd/mm/yyyy` and `HH:MM` formatting, plus a live duration and projected BMI preview before saving.
- **Goal Progress & BMI Tracking** – Track start weight, target weight, current weight, percentage progress toward your goal, and automatic BMI recalculation whenever height changes.
- **Interactive Analytics (Chart.js)** – Theme-aware Weight Trajectory (with target weight reference line), BMI progression, and Fasting Duration bar chart highlighting 40h+ milestones.
- **Searchable Sessions Log** – Filter by all sessions or 40h+ fasts, search by date/day/note, delete individual entries, or back up your history.
- **100% Private & Backwards-Compatible** – All data stays strictly local (`localStorage` key `fastingTrackerData`, format `version: 1`). JSON export/import uses native Windows Save/Open dialogs in the desktop app and remains fully compatible with v1 browser and Linux AppImage backups.

## Downloads (GitHub Releases)

### Windows 11 Portable `.exe` (v2.0.0 — Latest)

Download **`ADF-Tracker-Portable.exe`** from the [GitHub Releases](https://github.com/Vojislav77/alternate-day-fasting-tracker/releases) page:

- **No installation required** — double-click `ADF-Tracker-Portable.exe` to run immediately with the embedded modern app icon.
- **100% offline & private** — all sessions, goals, and theme settings stay local on your PC.
- **v1 backup compatible** — import existing JSON exports from the v1 web app or Linux AppImage via **Goals and data → Import JSON**.

### Running Locally from Source (Windows)

1. Double-click **`Start ADF Tracker.bat`** in this folder (automatically launches `release/ADF-Tracker-Portable.exe` if built, or starts Electron locally), or run:
   ```bash
   npm start
   ```

## Building the Standalone Portable `.exe`

To package the app into a single standalone Windows executable (`release/ADF-Tracker-Portable.exe`) with the embedded modern icon:

```bash
npm install
npm run build:portable
```

The resulting `release/ADF-Tracker-Portable.exe` can be copied anywhere or uploaded to GitHub Releases — no installer needed.

## Running as a Web App

### Live Demo

[Click here to try ADF Tracker live](https://vojislav77.github.io/alternate-day-fasting-tracker/)

### Local Web Build

You can also run or deploy the web frontend on its own:

```bash
npm install
npm run dev:vite       # Local dev server at http://localhost:5174
npm run build:renderer # Production static bundle in dist/
```

## Previous Release: Linux AppImage (v1.0.0)

For Linux users, the previous self-contained **v1.0.0 AppImage** remains available on the GitHub Releases page:

- **`FastingTracker-1.0.0.AppImage`** — wraps the v1 single-page app in a lightweight Electron shell and runs fully offline.
- **Run it** by double-clicking the file (KDE/GNOME) or running `./FastingTracker-1.0.0.AppImage` in a terminal.
- **Data portability** — JSON backups exported from the Linux AppImage (`version: 1`) can be imported directly into v2.0 via **Goals and data → Import JSON**.
- **Troubleshooting** — if it won't launch on newer distros, install FUSE support (`sudo dnf install fuse-libs`) or run `./FastingTracker-1.0.0.AppImage --appimage-extract-and-run`.

## Tech Stack

- **Desktop**: Electron 35 + `electron-builder` (Windows x64 Portable `.exe`)
- **Frontend**: React 18, TypeScript, Vite 6, Chart.js 4, Lucide Icons
- **Storage**: LocalStorage (`fastingTrackerData`, v1-compatible JSON export/import)

## License

This project is licensed under the [MIT License](LICENSE).
