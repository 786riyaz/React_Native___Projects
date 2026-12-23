// config/AppContext.js
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useState } from "react";
import { DEFAULT_DAILY_NAMES, DEFAULT_WEEKLY_ITEMS } from "./activityConfig";
import { normalizeTask } from "./due";
import { syncReminders } from "./reminders";
import { read, save, watch } from "./sync";
import { THEMES, THEME_ORDER } from "./theme";
const AppContext = createContext(null);
export function AppProvider({ children }) {
  const [activities, setActivitiesState] = useState({ daily: [], weekly: [] });
  const [history, setHistoryState] = useState({});
  const [customMeta, setCustomMetaState] = useState({});
  const [currentDate, setCurrentDate] = useState(
    new Date().toLocaleDateString("en-CA"),
  );
  const [theme, setTheme] = useState("purple");
  const [initialized, setInitialized] = useState(false);
  const [todos, setTodos] = useState([]);
  // LOAD (and reload when another device changes data)
  useEffect(() => {
    const load = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem("theme");
        if (THEME_ORDER.includes(savedTheme)) setTheme(savedTheme);
        const [act, hist, meta, list] = await Promise.all(
          [
            "activities",
            "activity_history",
            "activity_meta",
            "personal-tracker-todos",
          ].map(read),
        );
        setActivitiesState(
          act || {
            daily: [...DEFAULT_DAILY_NAMES],
            weekly: [...DEFAULT_WEEKLY_ITEMS],
          },
        );
        setHistoryState(hist || {});
        setCustomMetaState(meta || {});
        const tasks = (list || []).map(normalizeTask);
        setTodos(tasks);
        syncReminders(tasks);
      } catch (e) {
        console.error("Load error", e);
      } finally {
        setInitialized(true);
      }
    };
    load();
    return watch(load);
  }, []);
  const persisted = (key, setter) => (next) =>
    setter((prev) => {
      const value = typeof next === "function" ? next(prev) : next;
      save(key, value).catch(console.error);
      return value;
    });
  const setActivities = persisted("activities", setActivitiesState);
  const setCustomMeta = persisted("activity_meta", setCustomMetaState);
  const setHistory = persisted("activity_history", setHistoryState);
  const updateTodos = (next) =>
    setTodos((prev) => {
      const value = (typeof next === "function" ? next(prev) : next).map(
        normalizeTask,
      );
      save("personal-tracker-todos", value).catch(console.error);
      syncReminders(value);
      return value;
    });
  const updateDayStatus = (type, name, value) =>
    setHistory((prev) => {
      const old = prev[currentDate] || {};
      const day = { daily: { ...old.daily }, weekly: { ...old.weekly } };
      day[type][name] = value;
      return { ...prev, [currentDate]: day };
    });
  const toggleTheme = () => {
    const next =
      THEME_ORDER[(THEME_ORDER.indexOf(theme) + 1) % THEME_ORDER.length];
    setTheme(next);
    AsyncStorage.setItem("theme", next).catch(console.error);
  };
  return (
    <AppContext.Provider
      value={{
        activities,
        setActivities,
        history,
        setHistory,
        todos,
        setTodos: updateTodos,
        currentDate,
        setCurrentDate,
        theme,
        toggleTheme,
        themeObj: THEMES[theme] || THEMES.purple,
        customMeta,
        setCustomMeta,
        updateDayStatus,
        initialized,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
export function useApp() {
  return useContext(AppContext);
}
