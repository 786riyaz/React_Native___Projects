<div align="center">

<img src="assets/icon.png" alt="Personal Task Manager icon" width="110">

# Personal Task Manager (mobile)

**An offline-capable task manager for Android and iOS, built with React Native, Expo and Supabase.**

![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?logo=react&logoColor=black)
![Expo](https://img.shields.io/badge/Expo_SDK-58-000020?logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth_+_Postgres-3FCF8E?logo=supabase&logoColor=white)
![TanStack Query](https://img.shields.io/badge/TanStack_Query-5-FF4154?logo=reactquery&logoColor=white)

[Overview](#overview) · [Quick start](#quick-start) · [Screenshots](#screenshots) · [Architecture](#architecture) · [Database](#database) · [Build](#build-and-distribution)

**Personal Task Manager on every platform:** [Web](https://786riyaz.github.io/Personal_Task_Manager___React_JS/) · [Windows](https://github.com/786riyaz/Electron___Projects/releases/tag/Personal_Task_Manager_4_Supabase_FireBase) · [Android](https://github.com/786riyaz/React_Native___Projects/releases/tag/Personal_Task_Manager_4_Supabase_FireBase)

</div>

---

## Table of contents

- [Overview](#overview)
- [Quick start](#quick-start)
- [Screenshots](#screenshots)
- [Features](#features)
- [Technology stack](#technology-stack)
- [Architecture](#architecture)
- [Database](#database)
- [Data access and synchronization](#data-access-and-synchronization)
- [Reminders and notifications](#reminders-and-notifications)
- [Authentication and security](#authentication-and-security)
- [Project structure](#project-structure)
- [Configuration](#configuration)
- [Setting up a new Supabase project](#setting-up-a-new-supabase-project)
- [Development commands](#development-commands)
- [Build and distribution](#build-and-distribution)
- [Error handling and validation](#error-handling-and-validation)
- [Performance](#performance)
- [Testing and code quality](#testing-and-code-quality)
- [Related Applications](#related-applications)
- [Developer](#developer)

## Overview

Personal Task Manager organises daily work into a **My Day** view, **Important** and **Planned** views, a **Calendar**, and custom lists with groups. It is the React Native version of the Tasks app and uses the same Supabase database, so the same account works across clients.

Changes are applied to the screen immediately, queued on the device while offline, and sent to Supabase when the connection returns.

| | |
|---|---|
| Platforms | Android, iOS (through Expo) |
| App identifier | `com.tasks.mobile` |
| Version | 1.0.0 |
| Deep link scheme | `taskmanager://` |
| Backend | Supabase (Auth, PostgreSQL, Row Level Security, `pg_cron`) |
| Android APK | [`Personal Task Manager v4.apk`](000_APK_Files/Personal%20Task%20Manager%20v4.apk) |

The APK is built against a specific Supabase project. To use your own backend, [configure](#configuration) and [build](#build-and-distribution) the app yourself.

## Quick start

React Native (Expo SDK 58) version of the Tasks app, using the same Supabase database.

### Run
1. Copy your `.env` into this folder (the old `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` names work), or copy `.env.example` to `.env` and fill it in.
2. `npm i && npx expo start`
3. Scan the QR code with **Expo Go** (Android: inside Expo Go; iPhone: Camera app). Phone and computer must be on the same Wi-Fi (otherwise `npx expo start --tunnel`).

Needs Node.js 22.13 or newer.

### Supabase setting (required once, for password reset and sign-up emails)
Authentication > URL Configuration > Redirect URLs, add:
- `taskmanager://auth` (installed app)
- `exp://**` (Expo Go; remove it once you only use an installed app)

Open the email link on the phone. Brevo SMTP and the database stay as they are.
The SQL files in `supabase/` are your originals; do not run them again on an existing project.

### Using it on touch
- Hold the dotted grip and drag to reorder tasks, move them between groups, or drop them on "Move to My Day". Lists reorder the same way in Menu.
- Swipe the calendar left or right to change week or month.

### Notifications
- The app asks for permission after your first sign-in. You can also use Menu > Enable notifications.
- On phones with aggressive battery saving (Xiaomi, Oppo, Vivo and similar), set this app's battery use to unrestricted.
- Test in an installed (EAS) build: set a reminder 2 minutes ahead, then leave the app.
- Upcoming reminders are scheduled on the phone, so they fire with the app closed (up to the next 60).
- Changes made on another device are picked up the next time you open this app.
- Expo Go may show a warning about `expo-notifications`; this app only uses local notifications.

### Installable app
`npx eas-cli build -p android --profile preview` (free Expo account). Add your two values as EAS environment variables, because `.env` is not uploaded.

### Server push (reminders while the app is closed)
Set up the server first (see `PUSH_SETUP.md` in the web project), then:
1. In the Firebase console add an Android app with package name `com.tasks.mobile`; save `google-services.json` in this folder.
2. `npx eas-cli credentials` > Android > preview > Google Service Account > set up the FCM V1 key (Firebase > Project settings > Service accounts > Generate new private key). Do not commit that key.
3. Commit `google-services.json` and build a new APK.

> [!NOTE]
> `google-services.json` is listed in `.gitignore`. To commit it as described in step 3, use `git add -f google-services.json`. Never commit the service account key. `PUSH_SETUP.md` belongs to the web project and is not part of this folder.

## Screenshots

### Daily planning

<table>
<tr>
<td align="center" valign="top" width="25%"><img src="00_UT/02-my-day-undo-delete.jpg" alt="My Day with undo after delete" width="100%"><br><sub>My Day with undo after delete</sub></td>
<td align="center" valign="top" width="25%"><img src="00_UT/13-my-day-completed-tasks.jpg" alt="Completed section (light theme)" width="100%"><br><sub>Completed section (light theme)</sub></td>
<td align="center" valign="top" width="25%"><img src="00_UT/03-important-tasks.jpg" alt="Important" width="100%"><br><sub>Important</sub></td>
<td align="center" valign="top" width="25%"><img src="00_UT/04-planned-tasks.jpg" alt="Planned" width="100%"><br><sub>Planned</sub></td>
</tr>
</table>

### Calendar, task details and menu

<table>
<tr>
<td align="center" valign="top" width="25%"><img src="00_UT/05-calendar-month-view.jpg" alt="Calendar: month" width="100%"><br><sub>Calendar: month</sub></td>
<td align="center" valign="top" width="25%"><img src="00_UT/06-calendar-week-view.jpg" alt="Calendar: week" width="100%"><br><sub>Calendar: week</sub></td>
<td align="center" valign="top" width="25%"><img src="00_UT/10-task-details.jpg" alt="Task details" width="100%"><br><sub>Task details</sub></td>
<td align="center" valign="top" width="25%"><img src="00_UT/07-menu.jpg" alt="Menu" width="100%"><br><sub>Menu</sub></td>
</tr>
</table>

### Lists and data management

<table>
<tr>
<td align="center" valign="top" width="25%"><img src="00_UT/08-list-with-groups.jpg" alt="List with groups" width="100%"><br><sub>List with groups</sub></td>
<td align="center" valign="top" width="25%"><img src="00_UT/09-backup-and-cleanup-light.jpg" alt="Backup and cleanup" width="100%"><br><sub>Backup and cleanup</sub></td>
<td align="center" valign="top" width="25%"><img src="00_UT/14-clear-completed-confirm.jpg" alt="Clear completed confirmation" width="100%"><br><sub>Clear completed confirmation</sub></td>
<td align="center" valign="top" width="25%"><img src="00_UT/15-delete-completed-confirm.jpg" alt="Delete completed confirmation (dark)" width="100%"><br><sub>Delete completed confirmation (dark)</sub></td>
</tr>
</table>

### Notifications

<table>
<tr>
<td align="center" valign="top" width="33%"><img src="00_UT/11-reminder-notification-banner.jpg" alt="Reminder banner" width="100%"><br><sub>Reminder banner</sub></td>
<td align="center" valign="top" width="33%"><img src="00_UT/12-reminder-notification-shade.jpg" alt="Notification shade" width="100%"><br><sub>Notification shade</sub></td>
<td align="center" valign="top" width="33%"><img src="00_UT/01-app-icon-on-phone.jpg" alt="App icon on the phone" width="100%"><br><sub>App icon on the phone</sub></td>
</tr>
</table>

<details>
<summary><b>Sign-in screen</b></summary>
<br>

<table>
<tr>
<td align="center" valign="top" width="25%"><img src="00_UT/16-sign-in-expo-go.jpg" alt="Sign in (Expo Go)" width="100%"><br><sub>Sign in (Expo Go)</sub></td>
<td align="center" valign="top" width="25%"><img src="00_UT/17-sign-in-expo-go-alternate.jpg" alt="Sign in (Expo Go), alternate capture" width="100%"><br><sub>Sign in (Expo Go), alternate capture</sub></td>
</tr>
</table>

</details>

## Features

### Tasks

- Multiline task titles, subtasks, due date and time, and reminder date and time
- Important flag and a **Work on this now** marker
- Progress slider from 0 to 100 percent in steps of 10; reaching 100 completes the task
- Daily, weekly and monthly repeat. Completing a repeating task creates the next occurrence, including its subtasks. Monthly dates are clamped to the end of shorter months
- Completed section with **Clear completed**, and an 8-second undo after deleting

### Views

| View | Purpose |
|---|---|
| My Day | Today's tasks, with suggestions from yesterday's My Day and tasks due today in other lists |
| Important | Tasks marked with a star |
| Planned | Tasks with a due date |
| Calendar | Week and month views; swipe to move between periods |
| Lists and groups | Custom lists with task groups |
| Search | Find tasks across lists |
| Weekly report | Activity over the last 7 days, broken down by list |
| Trash | Restore items deleted in the last 7 days |

### Organisation and data

- Drag and drop to reorder tasks and lists, move tasks between groups, or drop them on **Move to My Day**
- **Add default lists** creates Work, Personal, Grocery, Learning and Entertainment
- JSON export through the system share sheet, and import from a file
- Bulk cleanup: delete completed tasks, all tasks, or all data. The last two require typing `DELETE`
- Dark and light themes, remembered on the device

## Technology stack

| Area | Technology |
|---|---|
| Framework | React Native 0.88.2, React 19.3.0, Expo SDK 58 |
| Language | TypeScript 5.9 (strict mode) |
| Server state | TanStack Query 5 |
| Backend client | `@supabase/supabase-js` 2 |
| Local storage | AsyncStorage |
| Connectivity | NetInfo |
| Notifications | `expo-notifications` |
| Files and sharing | `expo-document-picker`, `expo-file-system`, `expo-sharing` |
| Graphics and type | `react-native-svg`, Plus Jakarta Sans |
| Builds | EAS Build |

## Architecture

```mermaid
flowchart LR
    subgraph Device["Mobile app"]
        UI["Screens and UI components"]
        Store["useData store<br/>TanStack Query"]
        Box[("Outbox and cache<br/>AsyncStorage")]
        Rem["Reminder scheduler"]
    end
    subgraph Supabase
        Auth["Auth"]
        DB[("PostgreSQL<br/>with RLS")]
        Cron["pg_cron<br/>trash purge"]
    end
    UI --> Store
    Store <--> Box
    Store <--> DB
    UI --> Auth
    Store --> Rem
    Rem --> OS["Phone notifications"]
    Cron --> DB
```

### Design decisions

| Decision | Effect |
|---|---|
| No custom API server | The app calls Supabase directly; Row Level Security enforces data ownership |
| Optimistic updates with a persisted outbox | The interface stays responsive and changes survive being offline |
| Client-generated UUIDs | Tasks and subtasks can be created offline and linked immediately |
| Soft delete for lists, groups and tasks | Items can be restored from Trash for 7 days |
| Polling instead of Realtime | Data is refetched every 30 seconds and when the app becomes active |
| Custom drag and drop with `PanResponder` | No additional native gesture module |
| In-memory key-value store backed by AsyncStorage | Preferences and cache can be read synchronously after startup |

## Database

```mermaid
erDiagram
    lists ||--o{ task_groups : contains
    lists ||--o{ tasks : contains
    task_groups |o--o{ tasks : groups
    tasks ||--o{ subtasks : has

    lists {
        uuid id PK
        uuid user_id FK
        text name
        boolean is_my_day
        double position
        timestamptz deleted_at
    }
    task_groups {
        uuid id PK
        uuid user_id
        uuid list_id FK
        text name
        double position
        timestamptz deleted_at
    }
    tasks {
        uuid id PK
        uuid user_id
        uuid list_id FK
        uuid group_id FK
        text title
        boolean is_important
        boolean is_completed
        boolean is_current
        date due_date
        time due_time
        date my_day_date
        timestamptz reminder_at
        text repeat_rule
        double position
        timestamptz deleted_at
    }
    subtasks {
        uuid id PK
        uuid user_id
        uuid task_id FK
        text title
        boolean is_completed
        double position
    }
```

The app also reads and writes `progress_done` and `progress_total` on `tasks`. See [Setting up a new Supabase project](#setting-up-a-new-supabase-project).

| Script | Contents |
|---|---|
| [`001_schema.sql`](supabase/001_schema.sql) | Tables, indexes, `updated_at` trigger, RLS policies and grants |
| [`002_phase2.sql`](supabase/002_phase2.sql) | My Day list flag (one per user), due time, reminder time, current-task flag |
| [`003_trash.sql`](supabase/003_trash.sql) | `deleted_at` columns and a daily `purge-trash` job at `0 3 * * *` |

## Data access and synchronization

The app uses the Supabase client library against four tables. It does not define its own HTTP endpoints.

| Operation | Behavior |
|---|---|
| Read | Selects `lists`, `task_groups`, `tasks` and `subtasks`, ordered by `position` |
| Add | `upsert`, so a retried request does not create duplicates |
| Edit | `update` by `id`; bulk edits are sent in batches of 100 |
| Delete | Sets `deleted_at`; subtasks are removed permanently |

```mermaid
sequenceDiagram
    participant U as User
    participant A as App
    participant O as Outbox
    participant S as Supabase
    U->>A: Change a task
    A->>A: Update screen immediately
    A->>O: Queue operation
    alt Online
        O->>S: Send in order
        S-->>O: Success
        A->>S: Refetch data
    else Offline or server error
        O->>O: Keep for retry
    end
```

The queue is retried every 15 seconds, when the network reconnects, and when the app returns to the foreground. An operation rejected by the server for any other reason shows an alert and is removed from the queue. A **My Day** list is created automatically if the account has none.

## Reminders and notifications

- Up to the next 60 future alerts are scheduled on the phone, so they fire while the app is closed
- Alerts are created for the reminder time and for a due date with time
- Missed reminders are shown when the app is opened again
- Android uses a high-importance `reminders` channel and the exact alarm permissions
- Signing out clears scheduled reminders

### Optional server push

Installed builds (not Expo Go) register an Expo push token through the `register_device` database function. When the server job has run within the last 5 minutes, the app relies on server push; otherwise it keeps using on-phone reminders.

The server objects this needs (`register_device`, `push_devices`, `push_status` and the sending job) are not included in this folder's SQL scripts. They are set up separately as described in the web project. Without them the app continues with on-phone reminders.

## Authentication and security

- Email and password sign-up and sign-in through Supabase Auth, with a minimum password length of 6 characters
- Password reset and sign-up confirmation return to the app through `taskmanager://auth`
- The session is stored in AsyncStorage and refreshed while the app is active
- Row Level Security limits every table to rows where `user_id` matches the signed-in user
- Composite foreign keys keep lists, groups, tasks and subtasks within the same owner
- Signing out clears cached query data and scheduled reminders
- Importing a backup made by a different account is rejected

The Supabase **anon** key is included in the app by design; access control relies on RLS. Never place the `service_role` key in this app. Environment files, keystores and service account keys are excluded by `.gitignore`.

## Project structure

```text
04_Personal_Task_Manager-Supabase-Firebase/
├── App.tsx                 # Entry: fonts, providers, session and deep links
├── index.ts                # Registers the root component
├── app.config.js           # Expo configuration
├── eas.json                # EAS build profile
├── src/
│   ├── screens/
│   │   ├── Login.tsx       # Sign in, sign up, password reset
│   │   ├── Main.tsx        # Tab navigation and task views
│   │   ├── Calendar.tsx    # Week and month calendar
│   │   ├── Detail.tsx      # Task editor
│   │   ├── Menu.tsx        # Lists, search, settings, backup
│   │   ├── TaskRow.tsx     # Task list item
│   │   └── Views.tsx       # Weekly report and trash
│   ├── data.ts             # Queries, offline outbox, mutations
│   ├── lib.ts              # Supabase client, types, date helpers
│   ├── reminders.ts        # Local notification scheduling
│   ├── push.ts             # Server push registration and sign out
│   ├── backup.ts           # JSON export and import
│   ├── drag.tsx            # Drag and drop
│   ├── kv.ts               # Persistent key-value store
│   ├── theme.tsx           # Dark and light palettes
│   ├── ui.tsx              # Shared controls
│   └── Logo.tsx            # Logo component
├── supabase/               # SQL migrations 001 to 003
├── assets/                 # Icons and splash images
├── 00_UT/                  # Screenshots used in this document
└── 000_APK_Files/          # Android APK
```

## Configuration

Copy `.env.example` to `.env`.

| Variable | Required | Description |
|---|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon (public) key |

`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are accepted as fallbacks. If the values are missing, the app shows a configuration message.

To build under your own Expo account, replace `owner` and `extra.eas.projectId` in `app.config.js`.

## Setting up a new Supabase project

Existing projects that already serve the Tasks app should not run the original scripts again.

1. Create a project at [supabase.com](https://supabase.com).
2. In the SQL Editor, run `001_schema.sql`, `002_phase2.sql` and `003_trash.sql` in that order.
3. Run [`004_progress.sql`](https://github.com/786riyaz/Electron___Projects/blob/main/04_Personal_Task_Manager-Supabase-Firebase/supabase/004_progress.sql) from the desktop version of this project. It adds the progress columns, which are not included in this folder.
4. Add the redirect URLs listed in [Quick start](#quick-start).
5. Put the project URL and anon key in `.env`.

## Development commands

| Command | Description |
|---|---|
| `npm i` | Install dependencies |
| `npm start` | Start the Expo development server |
| `npm run android` | Start and open on Android |
| `npm run ios` | Start and open on iOS |
| `npm run typecheck` | Type-check without emitting files |

## Build and distribution

The `preview` profile in `eas.json` produces an internally distributed Android APK.

```bash
npx eas-cli login
npx eas-cli env:create --environment preview --name EXPO_PUBLIC_SUPABASE_URL --value <your-url> --visibility plaintext
npx eas-cli env:create --environment preview --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value <your-anon-key> --visibility plaintext
npx eas-cli build -p android --profile preview
```

Download the APK from the link EAS prints, then install it on the phone. iOS has a bundle identifier configured, but no iOS build profile is defined in this project.

## Error handling and validation

| Situation | Handling |
|---|---|
| Missing Supabase settings | Configuration message instead of the app |
| Invalid email or short password | Rejected on the sign-in form |
| Expired or invalid email link | Error from the link is shown |
| Offline or server error while saving | Operation stays in the outbox and is retried |
| Save rejected by the server | Alert with the error message |
| Offline at startup | Cached data with pending changes applied |
| Push unavailable | Falls back to on-phone reminders |
| Destructive cleanup | Confirmation dialog; typing `DELETE` for full deletion |

## Performance

- Cached data is shown when the server cannot be reached
- Edits update the screen before the network request completes
- Database indexes cover user, list, My Day date, due date and subtask lookups
- Bulk edits are batched to keep request URLs short
- Push status is checked at most once per minute

## Testing and code quality

TypeScript strict mode is enabled; run `npm run typecheck` before committing. The project does not include an automated test suite or lint configuration. The images in [`00_UT/`](00_UT) are captures from manual testing on an Android phone.

## Related Applications

Personal Task Manager is available on three platforms. All three use the same Supabase account and data.

| Platform | Get the app | Source code |
|---|---|---|
| **Web** | [Open live app](https://786riyaz.github.io/Personal_Task_Manager___React_JS/) | [Repository](https://github.com/786riyaz/Personal_Task_Manager___React_JS) |
| **Windows** | [Download](https://github.com/786riyaz/Electron___Projects/releases/tag/Personal_Task_Manager_4_Supabase_FireBase) | [Repository](https://github.com/786riyaz/Electron___Projects/tree/main/04_Personal_Task_Manager-Supabase-Firebase) |
| **Android** (this project) | [Download APK](https://github.com/786riyaz/React_Native___Projects/releases/tag/Personal_Task_Manager_4_Supabase_FireBase) | [Repository](https://github.com/786riyaz/React_Native___Projects/tree/main/04_Personal_Task_Manager-Supabase-Firebase) |

```mermaid
flowchart LR
  W[Web] <--> S[(Supabase)]
  D[Windows] <--> S
  M[Android] <--> S
```

## Developer

**Riyaz Pathan** · [github.com/786riyaz](https://github.com/786riyaz)
