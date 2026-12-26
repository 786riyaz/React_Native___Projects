<p align="center"><img src="assets/logo.png" width="120" alt="Personal Habit Tracker logo"></p>

<h1 align="center">Personal Habit Tracker</h1>

<p align="center">A habit tracker and to-do app for Android, built with React Native (Expo) and Supabase.<br>It shares its account and data with the <a href="https://habit-tracker-riyaz.vercel.app">web app</a>.</p>

<p align="center"><b>Personal Habit Tracker on every platform:</b> <a href="https://habit-tracker-riyaz.vercel.app/tracker">Web</a> · <a href="https://github.com/786riyaz/Electron___Projects/releases/tag/Personal_Habit_Tracker_3_SupaBase_FireBase">Windows</a> · <a href="https://github.com/786riyaz/React_Native___Projects/releases/tag/Personal_Habit_Tracker_3_Supabase_FireBase">Android</a></p>

<p align="center">
<img src="https://img.shields.io/badge/React_Native-0.88-61DAFB?logo=react&logoColor=black" alt="React Native 0.88">
<img src="https://img.shields.io/badge/Expo_SDK-58-000020?logo=expo&logoColor=white" alt="Expo SDK 58">
<img src="https://img.shields.io/badge/Supabase-Auth_+_Postgres_+_Realtime-3FCF8E?logo=supabase&logoColor=white" alt="Supabase">
<img src="https://img.shields.io/badge/Push-Expo_+_FCM-FFCA28?logo=firebase&logoColor=black" alt="Expo and FCM push">
<img src="https://img.shields.io/badge/Platform-Android-3DDC84?logo=android&logoColor=white" alt="Android">
</p>

---

## Contents
- [Overview](#overview)
- [Features](#features)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Data model](#data-model)
- [Data access and sync](#data-access-and-sync)
- [Reminder delivery](#reminder-delivery)
- [Authentication and security](#authentication-and-security)
- [Getting started](#getting-started)
- [Build the APK](#build-the-apk)
- [Push notifications](#push-notifications)
- [Project structure](#project-structure)
- [Error handling and validation](#error-handling-and-validation)
- [Performance](#performance)
- [Testing and code quality](#testing-and-code-quality)
- [Troubleshooting](#troubleshooting)
- [Related Applications](#related-applications)
- [Developer](#developer)

## Overview

Personal Habit Tracker records daily and weekly routines and manages a to-do list on Android. Activities, history and tasks are stored in Supabase under your account, so changes made in the web app appear on the phone and the other way round.

| | |
|---|---|
| Android package | `com.riyaz.habittracker` |
| Version | 1.0.0 |
| Web app | [habit-tracker-riyaz.vercel.app](https://habit-tracker-riyaz.vercel.app) |
| Android APK | [`Personal Habit Tracker v9.apk`](00_APK_Files/Personal%20Habit%20Tracker%20v9.apk) |

The APK is built against a specific Supabase project. To use your own backend, follow [Getting started](#getting-started) and [Build the APK](#build-the-apk).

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

A new account starts with a default routine of daily and weekly activities, which can be changed in **Setup**.

## Screenshots

### Sign in and Tracker
| Sign in | Tracker (dark) | Tracker (light) |
| :---: | :---: | :---: |
| <img src="00_UT/01-sign-in.jpg" width="240" alt="Sign in"> | <img src="00_UT/02-tracker-dark.jpg" width="240" alt="Tracker (dark)"> | <img src="00_UT/03-tracker-light.jpg" width="240" alt="Tracker (light)"> |

### ToDo
| All tasks | New task | Important |
| :---: | :---: | :---: |
| <img src="00_UT/04-todo-all-tasks.jpg" width="240" alt="All tasks"> | <img src="00_UT/05-todo-new-task.jpg" width="240" alt="New task"> | <img src="00_UT/06-todo-important.jpg" width="240" alt="Important"> |

### Dashboard and Month
| Dashboard | Month view |
| :---: | :---: |
| <img src="00_UT/07-dashboard.jpg" width="240" alt="Dashboard"> | <img src="00_UT/08-month-view.jpg" width="240" alt="Month view"> |

### Setup
| Daily | Weekly | Edit activity |
| :---: | :---: | :---: |
| <img src="00_UT/09-setup-daily.jpg" width="240" alt="Daily"> | <img src="00_UT/10-setup-weekly.jpg" width="240" alt="Weekly"> | <img src="00_UT/11-setup-edit-activity.jpg" width="240" alt="Edit activity"> |

### Menu and Get App
| Menu | Get App |
| :---: | :---: |
| <img src="00_UT/12-menu.jpg" width="240" alt="Menu"> | <img src="00_UT/13-get-app.jpg" width="240" alt="Get App"> |

### Notifications and app icon
| Banner | Notification panel | App icon |
| :---: | :---: | :---: |
| <img src="00_UT/14-notification-banner.jpg" width="240" alt="Banner"> | <img src="00_UT/15-notification-panel.jpg" width="240" alt="Notification panel"> | <img src="00_UT/16-app-icon.jpg" width="240" alt="App icon"> |

## Tech stack

| Area | Used |
| --- | --- |
| App | React Native 0.88, React 19, Expo SDK 58 |
| Backend | Supabase (authentication, database, realtime) |
| Push | Expo Push Service and Firebase Cloud Messaging |
| Reminder sender | `/api/reminders` in the web app (Vercel), called every minute by Supabase |
| Build | EAS Build |

Other libraries: `expo-sqlite` (provides `localStorage`), `expo-notifications`, `expo-file-system`, `expo-sharing`, `expo-document-picker`, `@react-native-community/datetimepicker`, `@expo/vector-icons` and `react-native-safe-area-context`.

## Architecture

```mermaid
flowchart LR
    subgraph Phone["Android app"]
        UI["Screens"]
        API["apiFetch<br/>write queue"]
        Merge["Three-way merge"]
        Local["On-phone reminders"]
    end
    subgraph Supabase
        Auth["Auth"]
        Table[("user_data")]
        RT["Realtime"]
        Cron["Scheduled call"]
    end
    Web["Web app<br/>/api/reminders"]
    UI --> Auth
    UI --> API --> Merge --> Table
    Table --> RT --> UI
    Cron --> Web
    Web --> Table
    Web --> Push["Expo Push + FCM"] --> Phone
    UI --> Local
```

| Decision | Effect |
|---|---|
| No mobile-specific server | The app reads and writes Supabase directly |
| `apiFetch` with web-style paths | Screens call `/api/...` paths that are resolved inside the app, not over HTTP |
| One row per data set | Every client shares the same simple storage format |
| Three-way merge with retry | Edits from two devices are combined instead of overwriting each other |
| Server-sent push with a local fallback | Tasks created elsewhere can still remind the phone |

## Data model

All data is kept in the `public.user_data` table, one row per user and key.

| Column | Purpose |
|---|---|
| `user_id` | Owner of the row |
| `key` | Which data set the row holds |
| `value` | The data as JSON |
| `device` | Device that wrote last |
| `updated_at` | Used to detect concurrent writes |

| Key | Contents |
|---|---|
| `activities` | `{ daily: [name], weekly: [{ name, days }] }` |
| `activity_meta` | Category and time for each activity name |
| `activity_history` | `{ "YYYY-MM-DD": { daily: { name: done }, weekly: { name: done } } }` |
| `personal-tracker-todos` | Ordered list of tasks: `id`, `task`, `category`, `due`, `dueTime`, `important`, `completed`, `note`, `createdAt` |
| `expo-push-devices` | Push token and time zone of each registered phone |

The table, its access policies and the reminder schedule are set up by the web app project and are not included in this folder.

## Data access and sync

```mermaid
sequenceDiagram
    participant U as User
    participant A as App
    participant S as Supabase
    U->>A: Tick an activity
    A->>A: Update screen
    A->>S: Read latest row
    A->>A: Apply the change
    A->>S: Update if updated_at is unchanged
    alt Another device wrote first
        A->>S: Read again and retry (up to 5 attempts)
    end
    S-->>A: Realtime change from other devices
    A->>S: Reload
```

- Writes run one at a time, and a read never returns data older than the latest write
- Saves from **Setup** are merged against the last version the device saw
- Renaming an activity moves its history, category and time to the new name
- Screens reload on Realtime changes from other devices and when the app returns to the foreground
- A connection is required to load and save; there is no offline queue

### Backup

**Export backup** saves activities, their categories and times, and activity history as JSON. **ToDo tasks are not included.** **Import backup** replaces the three exported data sets after confirmation.

## Reminder delivery

| Condition | How reminders arrive |
|---|---|
| Push registration succeeds | Sent by the web app through Expo Push and FCM; local copies are cancelled |
| Push unavailable | The phone schedules up to 60 upcoming open tasks itself |

Reminders are refreshed at sign-in, when the app is reopened and when data changes. Android uses a high-importance **Task reminders** channel. Turning reminders off removes this phone from the push device list.

## Authentication and security

- Email and password accounts through Supabase Auth
- Password reset opens the web app's reset page
- The session is stored on the device and refreshed while the app is active
- **Sign out** ends the session on this phone only
- Use only the publishable key in the app. Never use the service role key
- Data ownership must be enforced by Row Level Security on `user_data` in your Supabase project
- `.env`, `google-services.json`, keystores and service account keys are excluded from Git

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

The Supabase project needs the `user_data` table used by the web app, with Realtime enabled for it so that other devices' changes appear live.

## Build the APK

```bash
npm install -g eas-cli
eas login
eas init
eas build -p android --profile preview
```

`.easignore` lets the cloud build read `.env` and `google-services.json`, while Git ignores both.

If you use your own Expo and Firebase accounts, change the Android package name in `app.json` and the project ID that `eas init` manages.

`eas init` links the project to your Expo account. Push registration needs the project ID it writes to `app.json`.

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
├── index.js             # Registers the root component
├── app.json             # Expo configuration
├── app.config.js        # Adds google-services.json when present
├── eas.json             # Build profiles
├── assets/              # Icons and logo
├── 00_UT/               # Screenshots used in this README
├── 00_APK_Files/        # Android APK
├── docs/screenshots/    # Smaller copies of the screenshots
└── src/
    ├── screens/         # Auth, Tracker, Todo, Dashboard, Month, Setup
    ├── lib/             # Supabase and data logic
    ├── reminders.js     # Notifications
    ├── motion.js        # Animation speed (MOTION_MS)
    └── ui.js            # Themes and shared components
```

## Error handling and validation

| Situation | Handling |
|---|---|
| Supabase not configured | Setup message instead of the app |
| Missing email or password | Message on the sign-in screen |
| Load or save fails | Alert with the reason |
| Concurrent write | Retried up to 5 times |
| Empty or duplicate activity name | Alert before saving |
| Invalid backup file | Import is rejected |
| Removing or overwriting data | Activity removal and backup import ask for confirmation |

## Performance

- Ticks and edits appear on screen before the save finishes
- Unchanged reloads do not redraw the screen
- At most 60 reminders are scheduled on the phone
- Animation length is set in one place, `MOTION_MS` in `src/motion.js`

## Testing and code quality

The project has no automated test suite, lint or type-check configuration. The images in [`00_UT/`](00_UT) are captures from manual testing on an Android phone.

## Troubleshooting

| Problem | What to do |
| --- | --- |
| “Supabase is not set up” | Check `.env`, then run `npx expo start -c`. |
| Reminders say OFF | Check `google-services.json` and the FCM V1 key, then rebuild. |
| Reminders stop after closing the app | Allow autostart and set battery use to unrestricted. Don’t use **Force stop**. |
| No reminder for a task | Check that it has a due date, the bell is on and the web server is deployed. |

## Related Applications

Personal Habit Tracker is available on three platforms. All three use the same Supabase account and data.

| Platform | Get the app | Source code |
|---|---|---|
| **Web** | [Open live app](https://habit-tracker-riyaz.vercel.app/tracker) | [Repository](https://github.com/786riyaz/Personal_Habit_Tracker___NextJS) |
| **Windows** | [Download](https://github.com/786riyaz/Electron___Projects/releases/tag/Personal_Habit_Tracker_3_SupaBase_FireBase) | [Repository](https://github.com/786riyaz/Electron___Projects/tree/main/03_Personal_Habit_Tracker-Supabase-Firebase) |
| **Android** (this project) | [Download APK](https://github.com/786riyaz/React_Native___Projects/releases/tag/Personal_Habit_Tracker_3_Supabase_FireBase) | [Repository](https://github.com/786riyaz/React_Native___Projects/tree/main/03_Personal_Habit_Tracker-Supabase-Firebase) |

```mermaid
flowchart LR
  W[Web] <--> S[(Supabase)]
  D[Windows] <--> S
  M[Android] <--> S
```

## Developer

**Riyaz Pathan** · Made by [786riyaz](https://github.com/786riyaz)

---

<details>
<summary><b>Earlier setup notes</b></summary>

### Personal Habit Tracker (React Native / Expo)

#### Setup
Put your Supabase URL and publishable key in `.env` (copy of `.env.example`). Never use the secret key.

#### Run
    npm i
    npx expo start

#### Build an APK
    npm install -g eas-cli
    eas login
    eas init
    eas build -p android --profile preview

`.easignore` lets the cloud build read `.env`, so no other setup is needed.

#### Reminders for tasks created on other devices (Android)
1. Deploy the latest web app (its `/api/reminders` sends to phones).
2. console.firebase.google.com: add an Android app with package `com.riyaz.habittracker`, save `google-services.json` in this folder.
3. Firebase Project settings > Service accounts > Generate new private key.
4. `eas credentials` > Android > preview > Google Service Account > FCM V1 > upload that key. Do not commit it.
5. Build again with `eas build -p android --profile preview`.

</details>
