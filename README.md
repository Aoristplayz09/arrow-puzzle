# Arrow Puzzle: Android app

Every install is a new player: Level 1, no stars, empty history. Progress is saved only on that phone, and there is no server.

## Get the APK (no Android Studio needed)
1. Create a free GitHub repository and upload everything in this folder (keep the `.github` folder).
2. Open the repository's **Actions** tab, choose **Build Android APK**, press **Run workflow**.
3. When it finishes (about 5 minutes), download **arrow-puzzle-apk** from the run page and unzip it. `app-debug.apk` is the app.
4. Send that file to anyone. On their Android phone: open it, allow "install from this source", install.

## Or build it on your computer
Needs Node 20, JDK 17 and Android Studio's SDK.
```
npm install
npx cap add android
npm run apk
```
The file is `android/app/build/outputs/apk/debug/app-debug.apk`.

## Play without an APK
Upload the `www` folder to any static host (Netlify, GitHub Pages). Open the link in Chrome on Android and choose **Add to Home screen**.

## Later
- **Ads:** replace the `mock` provider in `www/js/ads.js`. Turn ads off with `adsEnabled: false` in `www/js/api.js`.
- **Play Store:** needs a signed release build (`assembleRelease`) and a Play Console account.
- **Name or id:** edit `appName` / `appId` in `capacitor.config.json`.
