# Personal Habit Tracker (React Native / Expo)

## Setup
Put your Supabase URL and publishable key in `.env` (copy of `.env.example`). Never use the secret key.

## Run
    npm i
    npx expo start

## Build an APK
    npm install -g eas-cli
    eas login
    eas init
    eas build -p android --profile preview

`.easignore` lets the cloud build read `.env`, so no other setup is needed.

## Reminders for tasks created on other devices (Android)
1. Deploy the latest web app (its `/api/reminders` sends to phones).
2. console.firebase.google.com: add an Android app with package `com.riyaz.habittracker`, save `google-services.json` in this folder.
3. Firebase Project settings > Service accounts > Generate new private key.
4. `eas credentials` > Android > preview > Google Service Account > FCM V1 > upload that key. Do not commit it.
5. Build again with `eas build -p android --profile preview`.
