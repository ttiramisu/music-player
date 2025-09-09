# 🎵 来听歌 (React Native Music Player)

A simple **offline music player app** built with **React Native + Expo**.  
It allows you to select local audio files, play them with **background support**, and provides essential features like **play/pause, skip, shuffle, and loop**. The selected songs are **cached using AsyncStorage** so you don’t have to re-import them every time.

---

## ✨ Features
- 🎶 Select and play local audio files from your device
- ▶️ Basic controls: Play, Pause, Next, Previous
- 🔁 Loop and 🔀 Shuffle support
- 💾 Caches your selected songs so they persist across app restarts
- 📀 Animated rotating record cover while playing
- 🎧 Background playback and earphone support

---

## 📦 Tech Stack
- [React Native](https://reactnative.dev/) with [Expo](https://expo.dev/)
- [expo-av](https://docs.expo.dev/versions/latest/sdk/av/) for audio playback
- [expo-document-picker](https://docs.expo.dev/versions/latest/sdk/document-picker/) for file selection
- [@react-native-async-storage/async-storage](https://react-native-async-storage.github.io/async-storage/) for caching songs
- [@expo/vector-icons](https://icons.expo.fyi/) for controls

---

## 🚀 Getting Started

1. Clone this repo:
   ```bash
   git clone https://github.com/ttiramisu/music-player-app.git
   cd music-player-app

2. Install dependencies:
   ```bash
   npm install
   ``` 
   or
   ```bash
   yarn install
   ```

3. Run app with expo
   ```bash
   npx expo start
   ```

4. Open in emulator or Expo Go app

## 🖼️ UI Overview

- Header: App title
- Rotating Record: Animated album art (placeholder image)
- Controls: Play/Pause, Next, Previous
- Options: Loop, Shuffle, Pick Songs
- Song List: Scrollable list of imported songs (current track highlighted)

## ⚠️ Notes

- Only works with locally picked audio files.
- If you clear app storage, cached songs will be lost.
- Background controls (lock screen widgets, notifications) are not yet implemented.
- The loop button dosent work.

## 📜 License
MIT License. Free to use and modify.