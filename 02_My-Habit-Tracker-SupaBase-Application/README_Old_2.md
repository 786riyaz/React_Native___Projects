<div align="center">

<img src="00_UT/00%20Application%20Icon.jpg" width="110" alt="My Habit Tracker icon" />

# My Habit Tracker

**A habit, routine and task tracker for Android with offline storage and cross-device sync**

![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?logo=react&logoColor=white)
![Expo](https://img.shields.io/badge/Expo_SDK-58-000020?logo=expo&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth_%7C_Postgres_%7C_Realtime-3FCF8E?logo=supabase&logoColor=white)
![Android](https://img.shields.io/badge/Android-APK_via_EAS-3DDC84?logo=android&logoColor=white)

[Download the Android build](https://github.com/786riyaz/React_Native___Projects/releases/tag/Habit_Tracker_1) · [Features](#key-features) · [Architecture](#system-architecture) · [Database](#database) · [Setup](#installation-and-setup)

</div>

<table>
<tr>
<td align="center" width="25%"><img src="00_UT/11%20Tracker%20Page.jpg" width="100%" alt="Tracker screen 11" /><br/><sub><b>Daily Tracker</b></sub></td>
<td align="center" width="25%"><img src="00_UT/21%20ToDo%20Page.jpg" width="100%" alt="ToDo screen 21" /><br/><sub><b>ToDo Manager</b></sub></td>
<td align="center" width="25%"><img src="00_UT/31%20DashBoard%20Page.jpg" width="100%" alt="DashBoard screen 31" /><br/><sub><b>Dashboard</b></sub></td>
<td align="center" width="25%"><img src="00_UT/41%20Month%20View%20Page.jpg" width="100%" alt="Month View screen 41" /><br/><sub><b>Month View</b></sub></td>
</tr>
</table>

## Table of Contents

1. [Introduction](#introduction)
2. [Screenshots](#screenshots)
3. [Key Features](#key-features)
4. [Technology Stack](#technology-stack)
5. [System Architecture](#system-architecture)
6. [Architectural Decisions](#architectural-decisions)
7. [Frontend Architecture](#frontend-architecture)
8. [Backend](#backend)
9. [Database](#database)
10. [Data API](#data-api)
11. [Authentication and Security](#authentication-and-security)
12. [Third-Party Integrations](#third-party-integrations)
13. [Project Structure](#project-structure)
14. [Configuration](#configuration)
15. [Installation and Setup](#installation-and-setup)
16. [Deployment](#deployment)
17. [Error Handling and Validation](#error-handling-and-validation)
18. [Performance](#performance)
19. [Implementation Highlights](#implementation-highlights)
20. [Developer](#developer)

## Introduction

My Habit Tracker organises a personal routine in one place: timed daily activities, weekday-based weekly activities and a categorised task list with reminders. Progress can be reviewed by date or across a whole month.

Data is kept on the device and synchronised through Supabase, so the same account shares it between this app, its desktop counterpart and other phones.

| Tab | Purpose |
|---|---|
| Tracker | Check off activities for any date |
| ToDo | Manage tasks and reminders |
| Dashboard | Review history and completion rates |
| Month View | See every activity across a month |
| Setup | Define the routine |

## Screenshots

### Daily Tracker
<table>
<tr>
<td align="center" width="25%"><img src="00_UT/11%20Tracker%20Page.jpg" width="100%" alt="Tracker screen 11" /></td>
<td align="center" width="25%"><img src="00_UT/12%20Tracker%20Page.jpg" width="100%" alt="Tracker screen 12" /></td>
<td align="center" width="25%"><img src="00_UT/13%20Tracker%20Page.jpg" width="100%" alt="Tracker screen 13" /></td>
<td align="center" width="25%"><img src="00_UT/14%20Tracker%20Page.jpg" width="100%" alt="Tracker screen 14" /></td>
</tr>
<tr>
<td align="center" width="25%"><img src="00_UT/15%20Tracker%20Page.jpg" width="100%" alt="Tracker screen 15" /></td>
<td align="center" width="25%"><img src="00_UT/16%20Tracker%20Page.jpg" width="100%" alt="Tracker screen 16" /></td>
<td align="center" width="25%"><img src="00_UT/17%20Tracker%20Page.jpg" width="100%" alt="Tracker screen 17" /></td>
</tr>
</table>

### ToDo Manager
<details>
<summary><b>View ToDo screens</b></summary>
<br/>

<table>
<tr>
<td align="center" width="25%"><img src="00_UT/20%20ToDo%20Page.jpg" width="100%" alt="ToDo screen 20" /></td>
<td align="center" width="25%"><img src="00_UT/21%20ToDo%20Page.jpg" width="100%" alt="ToDo screen 21" /></td>
<td align="center" width="25%"><img src="00_UT/22%20ToDo%20Page.jpg" width="100%" alt="ToDo screen 22" /></td>
<td align="center" width="25%"><img src="00_UT/23%20ToDo%20Page.jpg" width="100%" alt="ToDo screen 23" /></td>
</tr>
<tr>
<td align="center" width="25%"><img src="00_UT/24%20ToDo%20Page.jpg" width="100%" alt="ToDo screen 24" /></td>
<td align="center" width="25%"><img src="00_UT/25%20ToDo%20Page.jpg" width="100%" alt="ToDo screen 25" /></td>
<td align="center" width="25%"><img src="00_UT/26%20ToDo%20Page.jpg" width="100%" alt="ToDo screen 26" /></td>
<td align="center" width="25%"><img src="00_UT/27%20ToDo%20Page.jpg" width="100%" alt="ToDo screen 27" /></td>
</tr>
<tr>
<td align="center" width="25%"><img src="00_UT/28%20ToDo%20Page.jpg" width="100%" alt="ToDo screen 28" /></td>
<td align="center" width="25%"><img src="00_UT/29%20ToDo%20Page.jpg" width="100%" alt="ToDo screen 29" /></td>
<td align="center" width="25%"><img src="00_UT/30%20ToDo%20Page.jpg" width="100%" alt="ToDo screen 30" /></td>
</tr>
</table>

</details>

### Dashboard
<table>
<tr>
<td align="center" width="25%"><img src="00_UT/31%20DashBoard%20Page.jpg" width="100%" alt="DashBoard screen 31" /></td>
<td align="center" width="25%"><img src="00_UT/32%20DashBoard%20Page.jpg" width="100%" alt="DashBoard screen 32" /></td>
<td align="center" width="25%"><img src="00_UT/33%20DashBoard%20Page.jpg" width="100%" alt="DashBoard screen 33" /></td>
<td align="center" width="25%"><img src="00_UT/34%20DashBoard%20Page.jpg" width="100%" alt="DashBoard screen 34" /></td>
</tr>
</table>

### Month View
<p align="center"><img src="00_UT/41%20Month%20View%20Page.jpg" width="30%" alt="Month View screen 41" /></p>

### Activity Setup
<details>
<summary><b>View Setup screens</b></summary>
<br/>

<table>
<tr>
<td align="center" width="25%"><img src="00_UT/51%20Setup%20Page.jpg" width="100%" alt="Setup screen 51" /></td>
<td align="center" width="25%"><img src="00_UT/52%20Setup%20Page.jpg" width="100%" alt="Setup screen 52" /></td>
<td align="center" width="25%"><img src="00_UT/53%20Setup%20Page.jpg" width="100%" alt="Setup screen 53" /></td>
<td align="center" width="25%"><img src="00_UT/54%20Setup%20Page.jpg" width="100%" alt="Setup screen 54" /></td>
</tr>
<tr>
<td align="center" width="25%"><img src="00_UT/55%20Setup%20Page.jpg" width="100%" alt="Setup screen 55" /></td>
<td align="center" width="25%"><img src="00_UT/56%20Setup%20Page.jpg" width="100%" alt="Setup screen 56" /></td>
<td align="center" width="25%"><img src="00_UT/57%20Setup%20Page.jpg" width="100%" alt="Setup screen 57" /></td>
<td align="center" width="25%"><img src="00_UT/58%20Setup%20Page.jpg" width="100%" alt="Setup screen 58" /></td>
</tr>
<tr>
<td align="center" width="25%"><img src="00_UT/59%20Setup%20Page.jpg" width="100%" alt="Setup screen 59" /></td>
<td align="center" width="25%"><img src="00_UT/60%20Setup%20Page.jpg" width="100%" alt="Setup screen 60" /></td>
<td align="center" width="25%"><img src="00_UT/61%20Setup%20Page.jpg" width="100%" alt="Setup screen 61" /></td>
<td align="center" width="25%"><img src="00_UT/62%20Setup%20Page.jpg" width="100%" alt="Setup screen 62" /></td>
</tr>
<tr>
<td align="center" width="25%"><img src="00_UT/63%20Setup%20Page.jpg" width="100%" alt="Setup screen 63" /></td>
<td align="center" width="25%"><img src="00_UT/64%20Setup%20Page.jpg" width="100%" alt="Setup screen 64" /></td>
</tr>
</table>

</details>

## Key Features

### Daily Tracker
- Daily activities with category badges and 12-hour time labels.
- Weekly activities shown only on their assigned weekdays.
- Previous, next, today and date-picker navigation.
- Daily and weekly counters, a daily progress bar and an all-done message.

### ToDo Manager
- Five categories: Learning, Notes, Doubt, Work and Personal.
- Add, edit, complete, re-open and delete tasks.
- Optional due date and time, overdue highlighting and local reminders.

### Dashboard
- Recorded dates listed newest first with completion percentages.
- Progress ring and expandable detail panel for each date.

### Month View
- One row per activity with **done**, **missed** and **no data** cells.
- Month navigation.
- **Sync scrolling**, on by default, moves all rows together and can be switched off to scroll each row separately.

### Setup
- Add, edit and delete daily activities, with category and time.
- Add and delete weekly activities with a weekday selector.
- 13 activity categories.
- A starter routine of 25 daily and 10 weekly activities.

### Account, Sync and Appearance
- Email and password accounts.
- Offline use after sign-in, with changes uploaded on a later sync.
- Live updates between devices.
- Light, Dark and Purple themes.
- Safe-area layout for status bars, notches and navigation bars.

## Technology Stack

| Layer | Technology |
|---|---|
| Framework | Expo SDK 58, React Native 0.88, React 19 |
| Navigation | React Navigation 6 bottom tabs |
| State | React Context |
| Local storage | AsyncStorage |
| Authentication | Supabase Auth |
| Database and live updates | Supabase Postgres and Realtime |
| Notifications | expo-notifications |
| Date selection | @react-native-community/datetimepicker |
| Layout | react-native-safe-area-context |
| Build | EAS Build |

## System Architecture

```mermaid
flowchart LR
  subgraph Device
    UI[Screens] <--> CTX[AppContext]
    CTX <--> SYNC[sync.js]
    SYNC <--> STORE[(AsyncStorage)]
    CTX --> REM[reminders.js]
    REM --> OS[Local notifications]
  end
  subgraph Supabase
    AUTH[Auth]
    DB[(user_data)]
    RT[Realtime]
  end
  UI --> AUTH
  SYNC <--> DB
  DB --> RT --> SYNC
```

### Synchronisation flow

```mermaid
sequenceDiagram
  participant U as User
  participant C as AppContext
  participant S as sync.js
  participant L as AsyncStorage
  participant D as Supabase
  participant O as Other device
  U->>C: Tick an activity
  C->>S: save(key, value)
  S->>L: Store and mark as pending
  S->>D: Upsert row
  S->>L: Clear pending mark
  D-->>O: Realtime change
  O->>D: Download rows
  O->>O: Reload screens and reminders
```

## Architectural Decisions

| Decision | Reason |
|---|---|
| Local-first writes | The interface does not wait for the network |
| No custom server | Supabase provides authentication, storage and live updates |
| One JSON document per data type | Simple schema and direct mapping to app state |
| Row-level security | Access control is enforced in the database |
| Reminders rebuilt from the task list | Tasks created on other devices also notify |

## Frontend Architecture

```mermaid
flowchart TD
  App --> Gate{Signed in?}
  Gate -->|No| Auth[AuthScreen]
  Gate -->|Yes| SAP[SafeAreaProvider] --> Provider[AppProvider] --> Nav[NavigationContainer] --> Shell[Header and tabs]
  Shell --> T[Tracker]
  Shell --> D[ToDo]
  Shell --> B[Dashboard]
  Shell --> M[Month View]
  Shell --> S[Setup]
```

| Module | Responsibility |
|---|---|
| `App.js` | Sign-in gate, header, sign-out and tab navigation |
| `config/AppContext.js` | Activities, history, metadata, tasks, date and theme |
| `config/activityConfig.js` | Categories, default routine and metadata helpers |
| `config/theme.js` | Theme colour tokens |
| `config/sync.js` | Supabase client and synchronisation |
| `config/reminders.js` | Notification scheduling |
| `components/CategoryPill.js` | Category badge |
| `utils/confirm.js` | Native and web confirmation dialogs |
| `screens/` | Authentication screen and the five tabs |

## Backend

Supabase is the backend. The app connects with `@supabase/supabase-js`; there are no custom server routes or functions.

- **Auth** manages accounts and sessions.
- **Postgres** stores each user’s data.
- **Realtime** notifies signed-in devices of changes.

## Database

A single table, `public.user_data`, holds one row per user and data type.

| Column | Type | Description |
|---|---|---|
| `user_id` | `uuid` | Owner, referencing `auth.users`; rows are removed with the account |
| `key` | `text` | Data type |
| `value` | `jsonb` | Data |
| `device` | `text` | App session that last wrote the row |
| `updated_at` | `timestamptz` | Last upload time |

The primary key is `(user_id, key)`.

| `key` | Contents |
|---|---|
| `activities` | Daily names and weekly activities with weekdays |
| `activity_history` | Completion state by date |
| `activity_meta` | Category and time of customised activities |
| `personal-tracker-todos` | Tasks |

<details>
<summary><b>SQL schema</b></summary>
<br/>

```sql
create table if not exists public.user_data (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  key text not null,
  value jsonb not null,
  device text,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

alter table public.user_data enable row level security;

drop policy if exists "own rows" on public.user_data;
create policy "own rows" on public.user_data
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.user_data to authenticated;

alter publication supabase_realtime add table public.user_data;
```

</details>

<details>
<summary><b>Data structures</b></summary>
<br/>

```json
{
  "activities": { "daily": ["Fajr Salah"], "weekly": [{ "name": "Habit Tracking Review", "days": ["Sun"] }] },
  "activity_history": { "2026-12-23": { "daily": { "Fajr Salah": true }, "weekly": {} } },
  "activity_meta": { "Fajr Salah": { "category": "Salah", "time": "05:30" } },
  "personal-tracker-todos": [
    { "id": 1798000000000, "task": "Revise notes", "category": "Learning", "completed": false,
      "dueDateTime": null, "createdAt": "2026-12-23T04:30:00.000Z" }
  ]
}
```

</details>

## Data API

| Operation | Client call | Used for |
|---|---|---|
| Create account | `auth.signUp` | Registration |
| Sign in | `auth.signInWithPassword` | Login |
| Sign out | `auth.signOut` | Ending the session on this device |
| Session changes | `auth.onAuthStateChange` | Switching between sign-in and app |
| Download | `from('user_data').select('key, value')` | Refreshing local data |
| Upload | `from('user_data').upsert(...)` | Saving changes |
| Live updates | `channel(...).on('postgres_changes', ...)` | Detecting remote changes |

## Authentication and Security

- Email and password authentication; the form requires at least six password characters.
- Sessions persist and refresh automatically while the app is active.
- Row-level security restricts every read and write to the signed-in user’s rows.
- The app holds only the publishable key, never the secret or service-role key.
- Signing out removes synced data and scheduled reminders from the device. The theme preference remains.
- Cached data and the session are stored in AsyncStorage, which is not encrypted by the app.

## Third-Party Integrations

| Service | Role |
|---|---|
| Supabase | Authentication, database and live updates |
| Expo Application Services | Android builds |
| Expo Notifications | On-device reminders |

## Project Structure

```text
├── App.js
├── index.js
├── app.json
├── eas.json
├── package.json
├── components/
├── config/
│   ├── AppContext.js
│   ├── activityConfig.js
│   ├── reminders.js
│   ├── supabaseConfig.js
│   ├── supabaseConfig.sample.js
│   ├── sync.js
│   └── theme.js
├── screens/
│   ├── AuthScreen.js
│   ├── TrackerScreen.js
│   ├── TodoScreen.js
│   ├── DashboardScreen.js
│   ├── MonthViewScreen.js
│   └── SetupScreen.js
├── utils/
└── assets/
```

## Configuration

Supabase settings are defined in `config/supabaseConfig.js`; no environment variables are used.

```js
export const SUPABASE_URL = "https://<project-ref>.supabase.co";
export const SUPABASE_KEY = "<publishable-key>";
```

| `app.json` setting | Value |
|---|---|
| Name | My Habit Tracker |
| Android package | `com.riyaz.myhabittracker` |
| Version / version code | 1.1.0 / 3 |
| Orientation | Portrait |
| Android permissions | `RECEIVE_BOOT_COMPLETED`, `VIBRATE`, `USE_EXACT_ALARM` |

## Installation and Setup

Requirements: Node.js with npm, and a Supabase project.

1. Clone [React_Native___Projects](https://github.com/786riyaz/React_Native___Projects) and open the habit tracker folder.
2. Run the schema from the [Database](#database) section in the Supabase SQL Editor.
3. In **Authentication → Sign In / Providers → Email**, turn off **Confirm email** for immediate sign-in.
4. Copy `config/supabaseConfig.sample.js` to `config/supabaseConfig.js` and enter the project URL and publishable key.
5. Install and start:

```bash
npm install
npx expo start
```

| Command | Action |
|---|---|
| `npm start` | Start the Expo development server |
| `npm run android` | Start and open on Android |
| `npm run ios` | Start and open on iOS |
| `npm run web` | Start in a browser |

## Deployment

The Android APK is built with EAS Build:

```bash
npx eas-cli build -p android --profile preview
```

| Profile | Output |
|---|---|
| `development` | Development client APK |
| `preview` | Installable APK |
| `production` | Android App Bundle |

## Error Handling and Validation

| Situation | Behaviour |
|---|---|
| Upload fails | The change stays pending and is retried on a later sync |
| Download fails | Local data remains in use |
| Missing email or short password | A message is shown on the sign-in screen |
| Blank task or activity name | Not saved |
| Duplicate daily activity when adding | Not added |
| Weekly activity without a weekday | A notice is shown |
| Deleting a task or activity | Confirmation is required |
| Signing out with unsynced changes | A warning is shown |
| Past due time or denied permission | No reminder is scheduled |

## Performance

- Returning users see local data immediately while a refresh runs in the background.
- Unchanged values are neither rewritten nor uploaded.
- Only pending data types are uploaded.
- Network jobs and local writes run in ordered queues.
- Sorted activity lists and month dates are memoised.

## Implementation Highlights

**Pending-change tracking.** Changed keys are recorded on the device and cleared only after a successful upload of the current value.

**First sign-in merge.** Tasks already on the phone are combined with cloud tasks by ID, and history is merged by date. Cloud values take priority. Activities and their settings come from the cloud when present.

**Conflict behaviour.** Synchronisation works per data type. Concurrent edits to the same type are resolved by replacement, so one version overwrites the other.

**History keys.** Completion is recorded by date and activity name, so a renamed activity starts a new history under its new name.

**Completion rate.** The Dashboard divides completed activities by all configured daily and weekly activities.

**Synchronised scrolling.** Only the row being touched drives the others, which prevents scroll feedback loops.

## Developer

**Riyaz** · [GitHub @786riyaz](https://github.com/786riyaz) · [React_Native___Projects](https://github.com/786riyaz/React_Native___Projects)
