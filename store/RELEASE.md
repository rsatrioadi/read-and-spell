# Releasing Read & Spell to the App Store and Google Play

The website (GitHub Pages, `main`) stays as it is. The store apps are the same files wrapped with Capacitor 8 (`android/`, `ios/`), with speech through the phone's own text-to-speech engine.

## How the builds are made

- `npm ci`, then `npm run sync`: copies the web app into `www/` and into both native projects.
- Every push to the `store-release` branch runs `.github/workflows/store-builds.yml`:
  - web tests (engine, phone/tablet sessions, every question type, accents) and the store screenshots and feature graphic (artifact `store-screenshots`);
  - Android debug APK (for a phone, to try it) and release bundle `app-release.aab` (artifact `android-builds`); signed with the upload key if the repository secrets below exist;
  - iOS build for the simulator, to prove the Xcode project compiles. The App Store upload is made from a Mac (below).
- Icons and splash screens: `npm run assets` (sources in `store/assets/`).
- Version: `versionName`/`versionCode` in `android/app/build.gradle`; `MARKETING_VERSION`/`CURRENT_PROJECT_VERSION` in `ios/App/App.xcodeproj`. Bump both for each store update, and bump `VERSION` in `sw.js` and `js/app.js` for the website.

## One-time setup (owner only)

1. **Apple Developer Program**, enrolled as an individual: 99 USD per year. https://developer.apple.com/programs/enroll/
2. **Google Play Console** developer account: 25 USD once. A personal account created after 13 November 2023 must run a closed test with at least 12 testers for 14 days in a row before it can publish to production (Play Console Help, answer 14151465). An organisation account is exempt but needs a D-U-N-S number.
3. **Android upload key** (keep it safe; Google re-signs the app with Play App Signing):
   `keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000`
   Then add repository secrets `ANDROID_UPLOAD_KEYSTORE_BASE64` (`base64 -w0 upload.jks`), `ANDROID_UPLOAD_KEYSTORE_PASSWORD`, `ANDROID_UPLOAD_KEY_ALIAS`. Or sign locally with `jarsigner`.
4. **Fill in the two placeholders** in `privacy.html` and `store/listing.md`: developer name and contact email.
5. **Merge `store-release` into `main`** so the privacy policy is live at https://satrio.rukmono.id/read-and-spell/privacy.html (both stores need the URL).

## Google Play

1. Create the app: name "Read & Spell: UK Phonics", default language English (United Kingdom), App, Free.
2. App content: privacy policy URL, ads (none), app access, content rating, target audience 6-8, data safety (see `privacy-and-ratings.md`).
3. Store listing: text from `listing.md`; icon 512 x 512 from `store/assets/icon-only.png`; feature graphic and phone + 10-inch tablet screenshots from the `store-screenshots` artifact (`play-phone`, `play-tablet-10`).
4. Testing, closed testing: upload the signed `app-release.aab`, add at least 12 testers' Google accounts, keep them opted in for 14 days (personal accounts only).
5. Apply for production access from the Dashboard, then create the production release and **send for review**.

## App Store

1. On a Mac with Xcode 26: `npm ci && npm run sync`, open `ios/App/App.xcodeproj`, set Signing & Capabilities > Team to your account, Product > Archive, then Distribute App > App Store Connect.
2. App Store Connect: new app, bundle ID `id.rukmono.readspell`, SKU `readspell`, primary language English (U.K.).
3. Text from `listing.md`; screenshots from the artifact (`ios-iphone-6.9` or `ios-iphone-6.1`, and `ios-ipad-13`).
4. App Privacy: Data Not Collected. Age rating: all None (4+). Kids Category: Made for Kids, 6-8. Price: Free. Paste the review note from `privacy-and-ratings.md`.
5. Pick the uploaded build and **Submit for Review**.

## Before you press submit

- [ ] Try the debug APK on an Android phone: speech in a British voice, offline (airplane mode), grown-ups gate, privacy page and back.
- [ ] Try the app on an iPhone or iPad (TestFlight, or run from Xcode): same checks.
- [ ] Placeholders in `privacy.html` replaced; privacy URL live.
- [ ] `node store/check-listing.mjs` passes.
