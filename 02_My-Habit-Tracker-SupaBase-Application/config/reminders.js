// Rebuilds all reminders from the task list, so tasks synced from other devices also notify.
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { dueAt } from "./due";

const CHANNEL = "task-reminders";
let queue = Promise.resolve();

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function requestPermission() {
  if (Platform.OS === "web") return false;
  // Android needs the channel before it will ask for permission
  if (Platform.OS === "android")
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: "Task reminders",
      importance: Notifications.AndroidImportance.HIGH,
      sound: "default",
    });
  let { status } = await Notifications.getPermissionsAsync();
  if (status !== "granted")
    ({ status } = await Notifications.requestPermissionsAsync());
  return status === "granted";
}

export function syncReminders(todos) {
  if (Platform.OS === "web") return;
  const run = async () => {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      const due = todos.filter(
        (t) => !t.completed && t.due && dueAt(t) > new Date(),
      );
      if (!due.length || !(await requestPermission())) return;
      for (const t of due)
        await Notifications.scheduleNotificationAsync({
          content: {
            title: "⏰ Task Reminder",
            body: t.task,
            sound: "default",
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: dueAt(t),
            channelId: CHANNEL,
          },
        });
    } catch (e) {
      console.warn("Reminder error", e);
    }
  };
  queue = queue.then(run);
}
