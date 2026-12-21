# Privacy, age rating and children's-app answers

What the app does with data (checked in the code on 21 Dec 2026): progress and settings are saved in the app's local storage on the device; the app makes no network requests, has no analytics, ads, accounts, in-app purchases or links out of the app; speech uses the device's own text-to-speech engine; settings sit behind a multiplication-question parental gate.

## App Store Connect

**App Privacy ("nutrition label")**: Data Not Collected.
Apple's definition of "collect" is transmitting data off the device; this app transmits nothing.

**Age rating questionnaire**: answer None / No to every content question (violence, horror, mature themes, medical, profanity, sexual content, gambling, contests, unrestricted web access, user-generated content, messaging, advertising). Expected result: 4+.

**Kids Category**: select "Made for Kids", age band 6-8. Requirements from guideline 1.3 and 5.1.4, and how the app meets them:
- No links out, purchases or other distractions outside a parental gate: none in the app; the grown-ups page is behind a parental gate.
- No third-party analytics or advertising: none.
- No personal or device information sent to third parties: nothing is sent.
- Privacy policy linked in the app and in App Store Connect: grown-ups page links to privacy.html (bundled in the app).

**Export compliance**: the app uses no encryption beyond what iOS provides; Info.plist sets ITSAppUsesNonExemptEncryption = false, so App Store Connect will not ask.

**Review notes (paste into "Notes" for App Review)**:
> Read & Spell is a phonics and spelling practice app for children aged 6 to 8. It works fully offline; all content is bundled in the app and words are spoken with the device's built-in text-to-speech voices. There are no accounts, ads, purchases or network requests. The grown-ups page (button at the bottom of the home screen) is behind a parental gate: answer the multiplication question shown (for example 14 x 6 = 84).

## Google Play Console

**Data safety form**
- Does your app collect or share any of the required user data types? **No.**
- (The form then skips the data-type sections.) Encryption in transit and deletion questions are not asked when nothing is collected.

**Target audience and content**: target age group 6-8 only. This puts the app under the Families policy. How the app meets it:
- Content appropriate for children: yes.
- Privacy policy that matches the app: privacy.html.
- No AAID, IMEI, location, phone number or other identifiers collected: none; the only Android permission is INTERNET, which Capacitor's WebView needs and which the app does not use to send data.
- Only approved SDKs: none besides Capacitor (open source app runtime) and the text-to-speech plugin, neither of which collects data.
- Ads: "No, my app does not contain ads".
- Not "just a webview of a website": the app's files are bundled and it runs offline.

**Content rating (IARC questionnaire)**: category "Reference, News, or Educational"; answer No to violence, sexuality, language, controlled substances, gambling, user interaction, sharing location, purchases. Expected result: Everyone / PEGI 3 / IARC 3+.

**App access**: "All functionality is available without special access". Mention the parental gate answer as in the App Store note.

**Ads declaration**: No ads. **Government app**: No. **Financial features**: None. **Health**: None.
