# Prayer Tracker

A React Native (Expo) app for keeping track of the five daily prayers — mark each
one, get reminders, see your streak, and glance at the next prayer from your home
screen.

## Features

- **Daily prayers** — the five prayers for the day with their times and a tap to
  mark each as prayed.
- **Reminders** — local notifications before each prayer.
- **Home-screen widgets** — *Next Prayer* and *Today's Prayers*, built with
  `react-native-android-widget`.
- **Stats** — weekly, monthly and annual views of how consistent you have been.
- **Export** — save your record to an Excel file and share it.

Prayer times come from the free [Aladhan API](https://aladhan.com/prayer-times-api);
everything else is stored on the device.

## Built with

Expo, React Native, Redux Toolkit, React Navigation, Expo Notifications and
`xlsx`. State is kept with a small persistence middleware over AsyncStorage.

## Run it

```bash
npm install
npx expo start
```

Then open it in Expo Go or a development build. To build the Android APK:

```bash
npx eas build -p android --profile preview
```
