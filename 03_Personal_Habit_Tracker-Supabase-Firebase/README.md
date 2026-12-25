<p align="center"><img src="assets/logo.png" width="120" alt="Personal Habit Tracker logo"></p>

<h1 align="center">Personal Habit Tracker</h1>

<p align="center">A habit tracker and to-do app for Android, built with React Native (Expo) and Supabase.<br>It shares its account and data with the <a href="https://habit-tracker-riyaz.vercel.app">web app</a>.</p>

## Contents
- [Features](#features)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Build the APK](#build-the-apk)
- [Push notifications](#push-notifications)
- [Project structure](#project-structure)
- [Troubleshooting](#troubleshooting)

## Features

### Account
- Sign in and create account with email and password, with show/hide password.
- Forgot password by email. The link opens the web app’s reset page.
- Sign out from the menu.

### Tracker
- Daily activities, and weekly activities shown on their chosen weekdays.
- Week strip, date picker, previous/next arrows and a **Today** button.
- Progress card with completion count and percentage.
- Category labels and activity times.

### ToDo
- Add, edit, delete and complete tasks.
- Categories: Learning, Notes, Doubt, Work and Personal.
- Due date and time, overdue highlighting and important (★) tasks.
- **Tasks**, **Important** and **Planned** views, plus search.
- Drag the six-dot grip to reorder tasks within a category.
- Show or hide completed tasks.

### Dashboard, Month and Setup
- **Dashboard:** history by date, showing done and missed activities.
- **Month:** colour grid of every activity across the month.
- **Setup:** add, edit and remove daily and weekly activities, with category, time and weekdays.

### Reminders
- Push notifications for ToDo tasks that have a due date, including tasks created on the web.
- A task with a date but no time is reminded at 09:00 AM.
- Test notification and a shortcut to phone settings in the menu.
- Without push set up, the phone schedules reminders for tasks it has synced.

### General
- Dark, light and purple themes.
- Changes appear instantly and sync with the web app through Supabase.
- Smooth transitions, set to 0.3 seconds by default.
- Export and import a JSON backup.
- Links to the web, Windows and Android editions under **Get App**.
- Dates shown as `DD MMM YY` and times in 12-hour AM/PM format.

## Screenshots

### Sign in and Tracker
| Sign in | Tracker (dark) | Tracker (light) |
| :---: | :---: | :---: |
| <img src="docs/screenshots/sign-in.jpg" width="240" alt="Sign in"> | <img src="docs/screenshots/tracker-dark.jpg" width="240" alt="Tracker (dark)"> | <img src="docs/screenshots/tracker-light.jpg" width="240" alt="Tracker (light)"> |

### ToDo
| All tasks | New task | Important |
| :---: | :---: | :---: |
| <img src="docs/screenshots/todo.jpg" width="240" alt="All tasks"> | <img src="docs/screenshots/todo-new-task.jpg" width="240" alt="New task"> | <img src="docs/screenshots/todo-important.jpg" width="240" alt="Important"> |

### Dashboard and Month
| Dashboard | Month view |
| :---: | :---: |
| <img src="docs/screenshots/dashboard.jpg" width="240" alt="Dashboard"> | <img src="docs/screenshots/month-view.jpg" width="240" alt="Month view"> |

### Setup
| Daily | Weekly | Edit activity |
| :---: | :---: | :---: |
| <img src="docs/screenshots/setup-daily.jpg" width="240" alt="Daily"> | <img src="docs/screenshots/setup-weekly.jpg" width="240" alt="Weekly"> | <img src="docs/screenshots/setup-edit.jpg" width="240" alt="Edit activity"> |

### Menu and Get App
| Menu | Get App |
| :---: | :---: |
| <img src="docs/screenshots/menu.jpg" width="240" alt="Menu"> | <img src="docs/screenshots/get-app.jpg" width="240" alt="Get App"> |

### Notifications and app icon
| Banner | Notification panel | App icon |
| :---: | :---: | :---: |
| <img src="docs/screenshots/notification-banner.jpg" width="240" alt="Banner"> | <img src="docs/screenshots/notification-panel.jpg" width="240" alt="Notification panel"> | <img src="docs/screenshots/app-icon.jpg" width="240" alt="App icon"> |

## Tech stack

| Area | Used |
| --- | --- |
| App | React Native 0.88, React 19, Expo SDK 58 |
| Backend | Supabase (authentication, database, realtime) |
| Push | Expo Push Service and Firebase Cloud Messaging |
| Reminder sender | `/api/reminders` in the web app (Vercel), called every minute by Supabase |
| Build | EAS Build |

## Getting started

**You need:** Node.js (LTS), a Supabase project set up for the web app, and Expo Go or an Android phone.

```bash
npm i
cp .env.example .env    # Windows: copy .env.example .env
npx expo start -c
```

Fill in `.env` with your Supabase values:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxx
```

Use the publishable key only, never the service role key. Test push notifications in an installed APK rather than Expo Go.

## Build the APK

```bash
npm install -g eas-cli
eas login
eas init
eas build -p android --profile preview
```

`.easignore` lets the cloud build read `.env` and `google-services.json`, while Git ignores both.

If you use your own Expo and Firebase accounts, change the Android package name in `app.json` and the project ID that `eas init` manages.

## Push notifications

1. Deploy the web app, and run `supabase/reminders.sql` from its repository so reminders are checked every minute.
2. In the [Firebase console](https://console.firebase.google.com), add an Android app with the package name `com.riyaz.habittracker`.
3. Put `google-services.json` next to `package.json`.
4. In **Project settings → Service accounts**, generate a private key. Keep it outside the project.
5. Run `eas credentials` → **Android → preview → Google Service Account → FCM V1**, and upload that key.
6. Build and install the APK, turn the bell on, then tap **⋯ → Send test notification**. It should report **Reminders from other devices: ON**.

## Project structure

```text
├── App.js               # App shell: header, tabs, menu
├── app.json             # Expo configuration
├── app.config.js        # Adds google-services.json when present
├── eas.json             # Build profiles
├── assets/              # Icons and logo
├── docs/screenshots/    # Images used in this README
└── src/
    ├── screens/         # Auth, Tracker, Todo, Dashboard, Month, Setup
    ├── lib/             # Supabase and data logic
    ├── reminders.js     # Notifications
    ├── motion.js        # Animation speed (MOTION_MS)
    └── ui.js            # Themes and shared components
```

## Troubleshooting

| Problem | What to do |
| --- | --- |
| “Supabase is not set up” | Check `.env`, then run `npx expo start -c`. |
| Reminders say OFF | Check `google-services.json` and the FCM V1 key, then rebuild. |
| Reminders stop after closing the app | Allow autostart and set battery use to unrestricted. Don’t use **Force stop**. |
| No reminder for a task | Check that it has a due date, the bell is on and the web server is deployed. |

---

Made by [786riyaz](https://github.com/786riyaz)
