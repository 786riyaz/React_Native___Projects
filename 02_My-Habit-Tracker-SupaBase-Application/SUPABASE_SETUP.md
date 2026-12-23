# Supabase sync: build steps

1. Copy your `assets/` folder into this project (it was not in the code file).
2. Put the publishable key in `config/supabaseConfig.js` (same key as desktop).
3. `npm install`
4. `npx expo start` to test.
5. `npx eas-cli build -p android --profile preview` to build the APK.

No Supabase changes are needed. Sign in with the same account as the desktop app.
On first sign-in, cloud data wins; phone-only tasks and history are merged in.
The old REST backend is no longer used.
