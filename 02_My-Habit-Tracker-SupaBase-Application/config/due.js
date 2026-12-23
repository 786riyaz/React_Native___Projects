// Task date format shared by all apps: due = "YYYY-MM-DD" or "", dueTime = "HH:mm" or ""
const pad = (n) => String(n).padStart(2, "0");
export const toDate = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const toTime = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const REMIND_AT = "09:00"; // used when a task has a date but no time

// Converts older tasks (dueDateTime / notificationId) to the shared format
export function normalizeTask({ dueDateTime, notificationId, ...t }) {
  const old = dueDateTime ? new Date(dueDateTime) : null;
  const due = t.due || (old ? toDate(old) : "");
  let dueTime = t.dueTime ?? "";
  if (
    t.dueTime === undefined &&
    old &&
    toDate(old) === due &&
    toTime(old) !== "23:59"
  )
    dueTime = toTime(old);
  return { ...t, due, dueTime, important: !!t.important, note: t.note || "" };
}

// Local Date when the task is due, or null
export const dueAt = (t) =>
  t.due ? new Date(`${t.due}T${t.dueTime || REMIND_AT}:00`) : null;

export function isOverdue(t) {
  if (t.completed || !t.due) return false;
  return t.dueTime ? dueAt(t) < new Date() : t.due < toDate(new Date());
}

export function dueLabel(t) {
  if (!t.due) return "";
  const date = new Date(`${t.due}T12:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  if (!t.dueTime) return date;
  const time = new Date(`${t.due}T${t.dueTime}:00`).toLocaleTimeString(
    "en-US",
    { hour: "2-digit", minute: "2-digit" },
  );
  return `${date}, ${time}`;
}

// weekly activities scheduled on a date ("YYYY-MM-DD")
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const weeklyOn = (list, date) => {
  const day = DAY_NAMES[new Date(`${date}T12:00:00`).getDay()];
  return list.filter((w) => (w.days || []).includes(day));
};
