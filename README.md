# MyApp — Workout Tracker

A mobile workout logging app built with **Expo** and **React Native**. Track your gym sessions, log exercises and sets, and review your training history — all in a clean dark UI.

## Features

- **Home dashboard** — greeting, session count, total/weekly sets, and a quick-start CTA
- **Workout logger** — name your session, pick exercises from a category browser, and log sets with weight and reps
- **History** — browse past workouts with expandable detail; long-press to delete
- **Exercise library** — 7 muscle-group categories (Chest, Back, Legs, Shoulders, Arms, Core, Cardio) with 5 exercises each

## Tech Stack

| Layer | Library |
|---|---|
| Framework | [Expo](https://expo.dev) v54 |
| UI | React Native 0.81 |
| State | React `useState` |
| Safe area | `react-native-safe-area-context` |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) 18+
- [Expo CLI](https://docs.expo.dev/more/expo-cli/) — `npm install -g expo-cli`
- Expo Go app on your phone, or an Android/iOS simulator

### Install

```bash
git clone https://github.com/shasankbashyal/Learning_Fitness.git
cd Learning_Fitness
npm install
```

### Run

```bash
# Start the dev server
npm start

# Open on Android emulator
npm run android

# Open on iOS simulator
npm run ios

# Open in browser
npm run web
```

Scan the QR code in the terminal with **Expo Go** to run on your device.

## Project Structure

```
MyApp/
├── App.js          # All screens and components (single-file architecture)
├── index.js        # Entry point
├── app.json        # Expo config
├── assets/         # Icons and splash images
└── package.json
```

## License

MIT
