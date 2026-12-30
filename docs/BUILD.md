# Android APK builds

## Prerequisites

- Node.js 20 and npm
- JDK 17
- Android SDK and platform tools
- For EAS Build, an Expo account

## Local Gradle debug APK

Run from the repository root:

```bash
npm ci
npx expo prebuild --platform android --clean
(cd android && ./gradlew clean assembleDebug)
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

The installable debug APK is generated at:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

The debug APK is signed with the standard Android debug keystore and is intended for testing, not Play Store distribution.

## GitHub Actions debug APK

1. Push this workflow to the repository.
2. Open Actions, select Android APK, then select Run workflow.
3. Download the `cadence-android-debug-apk` artifact from the completed run.

The workflow runs `npm ci`, generates the Android project with Expo prebuild, runs `./gradlew assembleDebug`, and uploads the APK. It requires no repository secrets.

## EAS preview APK

Run once to link the Expo project and configure EAS:

```bash
npx eas-cli@latest login
npx eas-cli@latest build:configure
```

Then create an internally distributed, EAS-signed APK:

```bash
npx eas-cli@latest build --platform android --profile preview
```

`eas.json` defines the `preview` profile as an APK and the `production` profile as an Android app bundle. Use EAS credentials or managed signing for production distribution.

## iOS porting plan

The app already includes an iOS bundle identifier and the Face ID permission string through `expo-local-authentication`. For a later iOS build:

```bash
npx expo prebuild --platform ios --clean
npx eas-cli@latest build --platform ios --profile production
```

Apple Developer signing and App Store Connect configuration are required before distributing an iOS build.
