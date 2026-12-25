# Personal Task Manager (mobile)

React Native (Expo SDK 58) version of the Tasks app, using the same Supabase database.

## Run
1. Copy your `.env` into this folder (the old `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` names work), or copy `.env.example` to `.env` and fill it in.
2. `npm i && npx expo start`
3. Scan the QR code with **Expo Go** (Android: inside Expo Go; iPhone: Camera app). Phone and computer must be on the same Wi-Fi (otherwise `npx expo start --tunnel`).

Needs Node.js 22.13 or newer.

## Supabase setting (required once, for password reset and sign-up emails)
Authentication > URL Configuration > Redirect URLs, add:
- `taskmanager://auth` (installed app)
- `exp://**` (Expo Go; remove it once you only use an installed app)

Open the email link on the phone. Brevo SMTP and the database stay as they are.
The SQL files in `supabase/` are your originals; do not run them again on an existing project.

## Using it on touch
- Hold the dotted grip and drag to reorder tasks, move them between groups, or drop them on "Move to My Day". Lists reorder the same way in Menu.
- Swipe the calendar left or right to change week or month.

## Notifications
- The app asks for permission after your first sign-in. You can also use Menu > Enable notifications.
- On phones with aggressive battery saving (Xiaomi, Oppo, Vivo and similar), set this app's battery use to unrestricted.
- Test in an installed (EAS) build: set a reminder 2 minutes ahead, then leave the app.
- Upcoming reminders are scheduled on the phone, so they fire with the app closed (up to the next 60).
- Changes made on another device are picked up the next time you open this app.
- Expo Go may show a warning about `expo-notifications`; this app only uses local notifications.

## Installable app
`npx eas-cli build -p android --profile preview` (free Expo account). Add your two values as EAS environment variables, because `.env` is not uploaded.

## Server push (reminders while the app is closed)
Set up the server first (see `PUSH_SETUP.md` in the web project), then:
1. In the Firebase console add an Android app with package name `com.tasks.mobile`; save `google-services.json` in this folder.
2. `npx eas-cli credentials` > Android > preview > Google Service Account > set up the FCM V1 key (Firebase > Project settings > Service accounts > Generate new private key). Do not commit that key.
3. Commit `google-services.json` and build a new APK.
