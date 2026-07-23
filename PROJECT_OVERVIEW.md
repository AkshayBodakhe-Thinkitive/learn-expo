# Project Overview

This is an **Expo (React Native) SDK 57** app named `my-app`, using **Expo Router** for file-based navigation and TypeScript.

## What is Expo?

Expo is a framework and platform built on top of React Native that makes building mobile (iOS/Android) and web apps easier:

- **One codebase, multiple platforms** — write React/TypeScript once, run it on iOS, Android, and Web.
- **Managed native modules** — instead of hand-writing native iOS/Android code for things like camera, fonts, or file system access, you install an `expo-*` package (e.g. `expo-font`, `expo-image`, `expo-device`) and it's wired into the native layer for you.
- **Expo Router** — a file-based routing system (like Next.js) where files inside `src/app/` automatically become app screens/routes.
- **EAS (Expo Application Services)** — cloud build/submit service (`eas.json` config) used to build native binaries and submit to app stores without needing local Xcode/Android Studio setups.
- **Dev Client** — `expo-dev-client` lets you run a custom development build (instead of the generic "Expo Go" app) so you can test native modules during development.
- **Prebuild / native folders** — running `expo prebuild` generates the `ios/` and `android/` native project folders (visible in this repo) from your JS config, so you can still drop into native code if needed.

This project targets **Expo SDK 57**, which is a specific, recently changed version — the project's `AGENTS.md` explicitly calls out to check the versioned docs at `https://docs.expo.dev/versions/v57.0.0/` before writing code, since APIs have changed from older SDKs.

## Top-Level Structure

```
my-app/
├── src/                  # App source code (see below)
├── android/              # Native Android project (generated via `expo prebuild`)
├── ios/                  # Native iOS project (generated via `expo prebuild`)
├── assets/               # Images, icons, splash screens
├── scripts/
│   └── reset-project.js  # Expo's built-in "reset to blank project" helper script
├── app.json              # Expo app config (name, icons, splash, plugins, permissions)
├── eas.json              # EAS Build/Submit profiles (dev/preview/production)
├── package.json          # Dependencies & npm scripts
├── tsconfig.json         # TypeScript config
├── expo-env.d.ts         # Auto-generated Expo/TypeScript type declarations
├── CLAUDE.md             # Points to AGENTS.md for AI agent instructions
└── AGENTS.md             # Instructions: check Expo v57 docs before coding
```

## `src/` — Application Code

```
src/
├── app/                        # Expo Router screens (file-based routing)
│   ├── _layout.tsx             # Root layout — wraps all screens (navigation shell, theming, fonts)
│   ├── index.tsx                # "/" route — the home screen
│   └── explore.tsx              # "/explore" route — a second screen/tab
│
├── components/                 # Reusable UI components
│   ├── themed-text.tsx          # Text component that adapts to light/dark theme
│   ├── themed-view.tsx          # View component that adapts to light/dark theme
│   ├── app-tabs.tsx / .web.tsx   # Tab navigation UI (separate implementation for web)
│   ├── animated-icon.tsx / .web.tsx / .module.css   # Animated icon (native vs web versions)
│   ├── external-link.tsx        # Opens links in in-app browser / new tab
│   ├── hint-row.tsx             # Small UI helper component
│   ├── web-badge.tsx            # "running on web" badge
│   └── ui/                      # Lower-level UI primitives
│
├── constants/
│   └── theme.ts                 # Color palette / theme tokens (light & dark)
│
├── hooks/
│   ├── use-color-scheme.ts / .web.ts   # Detects light/dark mode (native vs web variant)
│   └── use-theme.ts             # Returns themed values based on color scheme
│
└── global.css                   # Global styles (used for the web build via react-native-web)
```

### Key pattern: `.web.tsx` files
Several files have a plain version (e.g. `app-tabs.tsx`) and a `.web.tsx` counterpart. Expo/Metro's bundler automatically picks the `.web.tsx` file when building for web, and the plain file for native (iOS/Android). This lets you use native-only APIs without breaking the web build.

### Routing
Because this uses **Expo Router**, navigation is defined by the file structure in `src/app/`:
- `src/app/_layout.tsx` — root layout wrapping every screen
- `src/app/index.tsx` — maps to the `/` (home) route
- `src/app/explore.tsx` — maps to the `/explore` route

## Native Projects (`android/`, `ios/`)

These are generated (not usually hand-edited) via `expo prebuild`. They contain the actual Xcode/Gradle projects used to produce native builds — useful if you need custom native code or local builds instead of EAS cloud builds.

## Scripts (`package.json`)

| Script | Purpose |
|---|---|
| `npm start` | Start the Expo dev server (Metro bundler) |
| `npm run android` | Build & run on an Android device/emulator |
| `npm run ios` | Build & run on an iOS device/simulator |
| `npm run web` | Run the app in a browser |
| `npm run lint` | Run Expo's lint config |
| `npm run reset-project` | Reset to a blank starter project |

## Notable Dependencies

- `expo-router` — file-based navigation
- `expo-image`, `expo-font`, `expo-system-ui`, `expo-status-bar` — common native building blocks
- `expo-glass-effect` — iOS "liquid glass" visual effect (SDK 57 addition)
- `react-native-reanimated` / `react-native-worklets` — high-performance animations
- `react-native-web` — enables the web target
