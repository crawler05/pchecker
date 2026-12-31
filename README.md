<p align="center">
  <img src="assets/logo-pink.png" alt="Cadence logo" width="160" />
</p>

<h1 align="center">Cadence</h1>

<p align="center"><strong>Private, local-first, offline cycle and wellness tracking.</strong></p>
<p align="center">Zero accounts. Zero tracking. Zero ads.</p>

## Overview

Cadence is a private, local-first, offline period and cycle tracker built with Expo, React Native, and TypeScript. Your logs and settings stay on your device; there is no cloud sync, third-party analytics, account system, or advertising.

### About

Cadence is built for people who want a calm, approachable way to understand their cycles without creating an account or sharing personal data with a cloud service. The experience centers on a simple Today view, a month and week calendar, and clear cycle insights, with optional reminders and an optional app lock.

Cycle predictions are estimates for informational purposes only. They are not medical advice or contraception.

## Features

- **Local-first storage:** All app data stays on-device. Daily logs are stored with AsyncStorage, while app settings and the selected theme are persisted in SQLite through `expo-sqlite`.
- **Cycle tracking:** Track period starts, daily flow, symptoms, moods, discharge, energy, intimacy, notes, and manual cycle start or period end markers.
- **Calendar view:** Browse month and week layouts with flow, predicted period, fertile window, ovulation estimate, and today markers.
- **Cycle insights and predictions:** Review cycle and period averages, regularity assessments, flagged history, predicted next period, fertile window, and ovulation estimates.
- **Three local themes:** Choose **Pink** (`rose`, the default), **Lavender** (`lavender`), or **Brown** (`cocoa`). The selection is saved locally in SQLite.
- **Settings and reminders:** Configure baseline cycle and period lengths, short-gap merging, upcoming period reminders, fertile window reminders, and late check-in reminders.
- **Optional app lock:** Use biometric unlock when available, with a 4–6 digit PIN fallback. PIN salts and hashes are stored in SecureStore.
- **Backup and data management:** Export JSON or CSV, import JSON backups in merge or replace mode, and reset all local data.

### Navigation

- **Today / Home:** Greeting, a seven-day date strip, circular cycle status, quick logging, and a Settings gear.
- **Calendar:** Month and week views with daily log access.
- **Insights:** Cycle metrics, predictions, charts, and flagged history.
- **Floating bottom bar:** Today, Calendar, a centered quick-log button, and Insights.
- **Settings:** Themes, cycle baselines, notifications, app lock, backups, and data reset.
- **About:** App information and privacy summary, reachable from Settings.
- **Daily log:** Opens as a modal from the calendar, date strip, Today actions, or centered quick-log button.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Expo `~53.0.0`, React Native `0.79.6`, React `19.0.0` |
| Language | TypeScript `~5.8.3` |
| Local persistence | `expo-sqlite` `~15.2.14` for settings and themes; AsyncStorage `2.1.2` for daily logs and notification schedule IDs |
| Navigation | React Navigation 7 with native stack navigation |
| Icons and fonts | `@expo/vector-icons` `^14.1.0` and `expo-font` `~13.3.2` |
| Reminders | `expo-notifications` `~0.31.5` |
| App lock | `expo-local-authentication`, `expo-secure-store`, and `expo-crypto` |
| Backup and files | `expo-document-picker`, `expo-file-system`, and `expo-sharing` |
| Tests | Jest and `ts-jest` |
| CI/CD | GitHub Actions workflow for automated Android APK builds |

The cycle ring and brand mark currently use React Native views and images; `react-native-svg` is not currently a dependency.

## Project Structure

```text
.
├── assets/                         # Logos and icons for Pink, Lavender, and Brown
├── src/
│   ├── backup/                     # JSON/CSV export and JSON import
│   ├── components/                 # Shared UI, cards, quick log, and cycle status
│   ├── constants/                  # Flow, symptom, mood, and other log options
│   ├── domain/                     # Cycle engine, date utilities, types, and tests
│   ├── navigation/                 # Bottom tabs and native stack navigation
│   ├── notifications/              # Local cycle reminder scheduling
│   ├── screens/                    # Today, Calendar, Insights, Settings, About, DailyLog
│   ├── security/                   # Biometric and PIN app lock
│   ├── state/                      # Cycle store provider and hook
│   ├── storage/                    # SQLite settings and AsyncStorage log repository
│   ├── theme/                      # Theme tokens, provider, and palettes
│   ├── utils/                      # Date, grid, and daily-log helpers
│   └── test/                       # Shared test mocks
├── .github/workflows/android-apk.yml
├── docs/BUILD.md
├── App.tsx
├── app.json
├── package.json
└── tsconfig.json
```

## Getting Started & Local Development

### Prerequisites

- Node.js 20 and npm, matching the GitHub Actions build environment.
- Java 17 and the Android SDK/platform tools for local Android builds.
- macOS with Xcode and EAS Build for iOS builds.

### Clone and run

```bash
git clone https://github.com/crawler05/pchecker.git
cd pchecker
npm install
npm run typecheck
npm test
npx expo start
```

Use `npm ci` instead of `npm install` for a clean, lockfile-based install. You can also run `npm start` or `npm run android` for the corresponding Expo commands.

## How to Compile / Build the APK

### Option A — Automated GitHub Actions (Recommended)

The `Android APK` workflow in `.github/workflows/android-apk.yml` is manually triggered with `workflow_dispatch`.

1. Open the repository's **Actions** tab.
2. Select **Android APK**.
3. Choose **Run workflow**, select `main`, and start the run.
4. Wait for the build to succeed, then download the `cadence-android-release-apk` artifact.
5. Extract the artifact and install the included `app-release.apk` on an Android device.

The workflow installs dependencies with `npm ci`, generates the Android project with Expo prebuild, runs `./gradlew assembleRelease`, and uploads the release APK.

### Option B — Local Android Release Build

Install JDK 17 and the Android SDK/platform tools, then run from the repository root:

```bash
npm ci
npx expo prebuild --platform android --clean
cd android
./gradlew assembleRelease
```

The release APK is generated at:

```text
android/app/build/outputs/apk/release/app-release.apk
```

Keep `expo-font` on the SDK 53-compatible `~13.3.2` line; this version is intentional for Expo autolinking compatibility and helps avoid SDK 53 autolinking conflicts.

### Option C — iOS Note

iOS compilation requires macOS with Xcode and EAS Build. After configuring EAS and an Expo account, run:

```bash
eas build --platform ios
```

Apple Developer signing is required for physical devices and App Store distribution.

## Credits & Contact

Built by **ddex tech**.

- Telegram: [@addex_05](https://t.me/addex_05)
- GitHub: [crawler05/pchecker](https://github.com/crawler05/pchecker)
