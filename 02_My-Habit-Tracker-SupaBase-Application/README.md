<div align="center">

# My Habit Tracker (Android)

**React Native app with offline cache, reminders and cloud sync**

![React Native](https://img.shields.io/badge/React_Native-0.88-149ECA?logo=react&logoColor=white) ![Expo](https://img.shields.io/badge/Expo-SDK_58-000020?logo=expo&logoColor=white) ![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white) ![Supabase](https://img.shields.io/badge/Supabase-Auth_%7C_Postgres_%7C_Realtime-3FCF8E?logo=supabase&logoColor=white) ![Android](https://img.shields.io/badge/Android-APK-3DDC84?logo=android&logoColor=white)

[Download the APK](https://github.com/786riyaz/React_Native___Projects/releases/tag/Habit_Tracker_1_SupaBase) · [Web](https://habit-tracker-riyaz.vercel.app/) · [Android](https://github.com/786riyaz/React_Native___Projects/releases/tag/Habit_Tracker_1_SupaBase) · [Windows](https://github.com/786riyaz/Electron___Projects/releases/tag/Habit_Tracker_2_SupaBase)

</div>

## Highlights

- **One account, three apps:** Android, web and Windows share live data.
- **Offline-first:** local cache with pending-change upload.
- **Local reminders**, including for tasks created on other devices.
- **Long-press drag and drop** built without a drag library.

<table>
<tr>
<td align="center" width="25%" valign="top"><img src="00_UT/00_Application_Icon.jpg" alt="Icon" width="100%" /><br/><sub>Icon</sub></td>
<td align="center" width="25%" valign="top"><img src="00_UT/00_Login_Page.jpg" alt="Sign in" width="100%" /><br/><sub>Sign in</sub></td>
<td align="center" width="25%" valign="top"><img src="00_UT/11_Tacker-Dark.jpg" alt="Dark" width="100%" /><br/><sub>Dark</sub></td>
<td align="center" width="25%" valign="top"><img src="00_UT/11_Tacker-Light.jpg" alt="Light" width="100%" /><br/><sub>Light</sub></td>
</tr>
</table>

## Table of Contents

- [Highlights](#highlights)
- [Project Overview](#project-overview)
- [Screenshots](#screenshots)
- [Key Features](#key-features)
- [Engineering Challenges](#engineering-challenges)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Architectural Decisions](#architectural-decisions)
- [Application Architecture](#application-architecture)
- [Backend and Database](#backend-and-database)
- [API Reference](#api-reference)
- [Authentication and Security](#authentication-and-security)
- [Third-Party Integrations](#third-party-integrations)
- [Project Structure](#project-structure)
- [Environment and Configuration](#environment-and-configuration)
- [Installation and Local Development](#installation-and-local-development)
- [Deployment](#deployment)
- [Error Handling and Validation](#error-handling-and-validation)
- [Performance](#performance)
- [Implementation Highlights](#implementation-highlights)
- [Troubleshooting](#troubleshooting)
- [Developer](#developer)

## Project Overview

My Habit Tracker is an Android application for daily habits, weekly routines and tasks. It keeps data on the device, schedules local reminders and shares its data with the web and Windows editions.

| Page | Purpose |
|---|---|
| Tracker | Mark activities for any date |
| ToDo | Organise tasks |
| Dashboard | Review history and completion |
| Month View | See a whole month at once |
| Setup | Define the routine |

## Screenshots

### Sign-in and themes

<table>
<tr>
<td align="center" width="25%" valign="top"><img src="00_UT/00_Application_Icon.jpg" alt="Icon" width="100%" /><br/><sub>Icon</sub></td>
<td align="center" width="25%" valign="top"><img src="00_UT/00_Login_Page.jpg" alt="Sign in" width="100%" /><br/><sub>Sign in</sub></td>
<td align="center" width="25%" valign="top"><img src="00_UT/11_Tacker-Dark.jpg" alt="Dark" width="100%" /><br/><sub>Dark</sub></td>
<td align="center" width="25%" valign="top"><img src="00_UT/11_Tacker-Light.jpg" alt="Light" width="100%" /><br/><sub>Light</sub></td>
</tr>
<tr>
<td align="center" width="25%" valign="top"><img src="00_UT/11_Tacker-Purple.jpg" alt="Purple" width="100%" /><br/><sub>Purple</sub></td>
<td align="center" width="25%" valign="top"><img src="00_UT/12_Tracker_Page.jpg" alt="Tracker" width="100%" /><br/><sub>Tracker</sub></td>
</tr>
</table>

### ToDo

<table>
<tr>
<td align="center" width="25%" valign="top"><img src="00_UT/21_ToDo-Add_Task.jpg" alt="Add task" width="100%" /><br/><sub>Add task</sub></td>
<td align="center" width="25%" valign="top"><img src="00_UT/22_ToDo-Add_Task.jpg" alt="Task details" width="100%" /><br/><sub>Task details</sub></td>
<td align="center" width="25%" valign="top"><img src="00_UT/23_ToDo-Task_Completion.jpg" alt="Completion" width="100%" /><br/><sub>Completion</sub></td>
<td align="center" width="25%" valign="top"><img src="00_UT/24_ToDo-Task_OverDue.jpg" alt="Overdue" width="100%" /><br/><sub>Overdue</sub></td>
</tr>
<tr>
<td align="center" width="25%" valign="top"><img src="00_UT/25_ToDo-Delete_Task.jpg" alt="Delete" width="100%" /><br/><sub>Delete</sub></td>
<td align="center" width="25%" valign="top"><img src="00_UT/25_ToDo-Notification.jpg" alt="Reminder" width="100%" /><br/><sub>Reminder</sub></td>
</tr>
</table>

### Progress

<table>
<tr>
<td align="center" width="25%" valign="top"><img src="00_UT/31_Dashboard_Page.jpg" alt="Dashboard" width="100%" /><br/><sub>Dashboard</sub></td>
<td align="center" width="25%" valign="top"><img src="00_UT/32_Dashboard_Page.jpg" alt="Date details" width="100%" /><br/><sub>Date details</sub></td>
<td align="center" width="25%" valign="top"><img src="00_UT/41_Month_View.jpg" alt="Month View" width="100%" /><br/><sub>Month View</sub></td>
</tr>
</table>

### Setup

<details><summary>View screenshots</summary><br/>

<table>
<tr>
<td align="center" width="25%" valign="top"><img src="00_UT/51_Setup-Daily_Task.jpg" alt="Daily" width="100%" /><br/><sub>Daily</sub></td>
<td align="center" width="25%" valign="top"><img src="00_UT/51_Setup-Weekly_Task.jpg" alt="Weekly" width="100%" /><br/><sub>Weekly</sub></td>
<td align="center" width="25%" valign="top"><img src="00_UT/52_Setup-Adding_Daily_Task.jpg" alt="Add daily" width="100%" /><br/><sub>Add daily</sub></td>
<td align="center" width="25%" valign="top"><img src="00_UT/52_Setup-Edit_Daily_Task.jpg" alt="Edit daily" width="100%" /><br/><sub>Edit daily</sub></td>
</tr>
<tr>
<td align="center" width="25%" valign="top"><img src="00_UT/53_Setup-Adding_Weekly_Task_1.jpg" alt="Add weekly" width="100%" /><br/><sub>Add weekly</sub></td>
<td align="center" width="25%" valign="top"><img src="00_UT/53_Setup-Adding_Weekly_Task_2.jpg" alt="Choose days" width="100%" /><br/><sub>Choose days</sub></td>
<td align="center" width="25%" valign="top"><img src="00_UT/54_Setup-Delete_Task.jpg" alt="Delete" width="100%" /><br/><sub>Delete</sub></td>
</tr>
</table>

</details>

## Key Features

### Daily routine
- Daily activities with category and time, and weekly activities shown on their weekdays.
- Completion history by date and a month grid.
- Completion percentage based on daily activities plus the weekly activities scheduled that day.
- Dark, Light and Purple themes.

### Tasks
- Five categories with add, edit, complete and delete.
- Optional due date and time, with overdue highlighting.
- Hold a task and drag to reorder or change category.

### Platform
- Works offline after sign-in and syncs when reconnected.
- Local reminders at the due time (9:00 AM for date-only tasks).
- Month View with synchronised row scrolling, which can be turned off.

## Engineering Challenges

| Challenge | Solution |
|---|---|
| Devices overwriting each other | Three-way merge against the last synced value, with a conditional write on `updated_at` and retry |
| Different task date formats across clients | One `due` / `dueTime` model, converting older data when read |
| Keyboard covering the task field | The task sheet moves to the top while typing |
| Dragging tasks between scrolling categories | Measured layouts, raw touch events and edge auto-scroll |
| Tasks created on other devices not notifying | The reminder schedule is rebuilt from the task list after sync |
| Content hidden under system bars | Safe-area insets on the header and tab bar |

## Technology Stack

| Layer | Technology |
|---|---|
| Framework | Expo SDK 58, React Native 0.88, React 19 |
| Navigation | React Navigation 6 bottom tabs |
| State | React Context |
| Local storage | AsyncStorage |
| Data and auth | Supabase |
| Notifications | expo-notifications |
| Pickers and layout | datetimepicker, safe-area-context |
| Build | EAS Build |

## System Architecture

```mermaid
flowchart LR
  W[Web · Next.js] <--> A
  D[Windows · Electron] <--> A
  M[Android · React Native] <--> A
  subgraph Supabase
    A[Auth and API] --> DB[(user_data)]
    DB --> R[Realtime]
  end
  R --> W & D & M
```

### Synchronisation flow

```mermaid
sequenceDiagram
  participant A as Device A
  participant S as Supabase
  participant B as Device B
  A->>S: Read current row
  A->>A: Merge local change
  A->>S: Write if updated_at is unchanged
  alt Row changed meanwhile
    A->>S: Read, merge and retry
  end
  S-->>B: Realtime event
  B->>S: Read latest data
```

## Architectural Decisions

| Decision | Reason |
|---|---|
| Supabase without a custom server | One backend for three clients |
| One JSON document per data type | Small schema that maps directly to app state |
| Client-side three-way merge | Keeps edits to different items from several devices |
| Conditional writes on `updated_at` | Detects concurrent writes |
| Row-level security | Access is enforced by the database |

## Application Architecture

```mermaid
flowchart TD
  App[App: session gate] --> Auth[AuthScreen]
  App --> Ctx[AppProvider] --> Tabs[Tracker · ToDo · Dashboard · Month View · Setup]
  Ctx <--> Sync[sync.js]
  Sync <--> AS[(AsyncStorage)]
  Sync <--> DB[(Supabase)]
  Ctx --> Rem[reminders.js] --> OS[Android notifications]
```

| Module | Responsibility |
|---|---|
| `App.js` | Sign-in gate, safe areas, header and tabs |
| `config/AppContext.js` | Shared state |
| `config/sync.js`, `cloud.js` | Cache, pending changes, merge and live updates |
| `config/reminders.js`, `due.js` | Reminders and task dates |
| `config/useTaskDrag.js` | Long-press drag and drop with auto-scroll |

## Backend and Database

Supabase provides authentication, the Postgres database and change notifications.

All apps use one table, `public.user_data`, with one row per user and data type.

| Column | Type | Purpose |
|---|---|---|
| `user_id` | `uuid` | Owner (`auth.users`) |
| `key` | `text` | Data type |
| `value` | `jsonb` | Data |
| `device` | `text` | Client that last wrote |
| `updated_at` | `timestamptz` | Last write; used to detect concurrent writes |

| `key` | `value` |
|---|---|
| `activities` | `{ "daily": [names], "weekly": [{ "name", "days" }] }` |
| `activity_meta` | `{ name: { "category", "time" } }` |
| `activity_history` | `{ "YYYY-MM-DD": { "daily": {}, "weekly": {} } }` |
| `personal-tracker-todos` | Ordered task list |

```json
{ "id": 1798000000000, "task": "Attend lecture", "category": "Learning", "completed": false,
  "important": false, "note": "", "due": "2026-12-23", "dueTime": "11:59",
  "createdAt": "2026-12-23T04:30:00.000Z" }
```

`due` and `dueTime` are empty strings when not set.

<details><summary>SQL schema</summary>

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

## API Reference

<details>
<summary>View api reference</summary>
<br/>

| Operation | Call |
|---|---|
| Register, sign in, sign out | `auth.signUp`, `auth.signInWithPassword`, `auth.signOut` |
| Session changes | `auth.onAuthStateChange` |
| Read | `from('user_data').select(...)` |
| Write | conditional `update` or `insert` |
| Live changes | `channel().on('postgres_changes', ...)` |

</details>

## Authentication and Security

- Email and password accounts through Supabase Auth, with persistent sessions.
- Row-level security restricts every row to its owner (`auth.uid() = user_id`).
- Clients use only the publishable key.
- Signing out ends the session on that device.
- Local caches and exported backups are not encrypted by the application.

## Third-Party Integrations

| Service | Use |
|---|---|
| Supabase | Authentication, database, realtime |
| Expo Application Services | APK builds |

## Project Structure

<details>
<summary>View project structure</summary>
<br/>

```text
App.js
config/     # AppContext, sync, cloud (merge), due, reminders, useTaskDrag
screens/    # Auth, Tracker, ToDo, Dashboard, MonthView, Setup
components/ utils/ assets/
app.json    eas.json
```

</details>

## Environment and Configuration

No environment variables. Settings are in `config/supabaseConfig.js` (`SUPABASE_URL`, `SUPABASE_KEY`).

| `app.json` | Value |
|---|---|
| Android package | `com.riyaz.myhabittracker` |
| Orientation | Portrait |
| Permissions | `RECEIVE_BOOT_COMPLETED`, `VIBRATE`, `USE_EXACT_ALARM` |

## Installation and Local Development

### Supabase

1. Create a project at [supabase.com](https://supabase.com) and run the [SQL schema](#backend-and-database) in the SQL Editor.
2. For immediate sign-in, turn off **Authentication → Sign In / Providers → Email → Confirm email**.
3. Copy the project URL and publishable key.

### Application

Requirements: Node.js 22 LTS or later.

Copy `config/supabaseConfig.sample.js` to `config/supabaseConfig.js`:

```js
export const SUPABASE_URL = "https://your-project-ref.supabase.co";
export const SUPABASE_KEY = "your-publishable-key";
```

```bash
git clone https://github.com/786riyaz/React_Native___Projects.git
cd React_Native___Projects/02_My-Habit-Tracker-SupaBase-Application
npm install
npx expo start   # scan the QR code with Expo Go
```

## Deployment

### Android APK

Create a free account at [expo.dev](https://expo.dev), then:

```bash
npx eas-cli login
npx eas-cli build -p android --profile preview
```

1. Accept the prompts to link the project and generate an Android keystore on the first build.
2. When the build finishes, open the link and download the APK.
3. Copy it to the phone, allow **Install unknown apps**, and install.
4. Allow notifications when asked.
5. Upload the APK to a GitHub release.

Before each release, increase `version` and `android.versionCode` in `app.json`. `config/supabaseConfig.js` must be included in the upload: EAS skips files excluded by `.gitignore`.

| EAS profile | Output |
|---|---|
| `development` | Development client |
| `preview` | Installable APK |
| `production` | App Bundle (AAB) for Google Play |

## Error Handling and Validation

<details>
<summary>View error handling and validation</summary>
<br/>

| Situation | Behaviour |
|---|---|
| Upload or download fails | Change stays pending; local data remains usable |
| Weak or missing sign-in input | Message on the sign-in screen |
| Sign out with pending changes | Warning before continuing |
| Delete | Confirmation required |
| Notification permission denied | No reminder is scheduled |
| Concurrent write | Re-read, merged and retried |

</details>

## Performance

- Returning users see cached data immediately.
- Only changed data types are uploaded.
- Network and storage work is queued.
- Sorted lists and month dates are memoised.

## Implementation Highlights

**Three-way merge.** Each change is compared with the last value the client saw and the latest cloud value. Additions, deletions and ordering are combined; for the same field, the later write wins.

**Ordered tasks.** List order is stored data, so manual reordering syncs across devices.

**Shared date rules.** `due` (`YYYY-MM-DD`) and `dueTime` (`HH:mm`) are optional, and older task formats are converted when read.

## Troubleshooting

<details>
<summary>View troubleshooting</summary>
<br/>

| Problem | Solution |
|---|---|
| No reminder | Allow notifications and exact alarms; disable battery restriction for the app; open the app once to sync |
| Build cannot find `supabaseConfig` | Make sure the file exists and is not ignored |
| Dependency conflict on install | Keep `.npmrc` with `legacy-peer-deps=true` |
| Data not syncing | Use the same account and latest version on every device; check the connection |
| Cannot sign in | Check the project URL and key; confirm the email or disable confirmation |

</details>

## Developer

**Riyaz Pathan** · [GitHub @786riyaz](https://github.com/786riyaz) · [moh.riyazpathan@gmail.com](mailto:moh.riyazpathan@gmail.com)
