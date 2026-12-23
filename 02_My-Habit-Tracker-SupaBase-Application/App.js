import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { NavigationContainer } from "@react-navigation/native";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  SafeAreaProvider,
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { AppProvider, useApp } from "./config/AppContext";
import DashboardScreen from "./screens/DashboardScreen";
import MonthViewScreen from "./screens/MonthViewScreen";
import SetupScreen from "./screens/SetupScreen";
import TodoScreen from "./screens/TodoScreen";
import TrackerScreen from "./screens/TrackerScreen";
import AuthScreen from "./screens/AuthScreen";
import { syncReminders } from "./config/reminders";
import { flush, signOut, start, supabase } from "./config/sync";
async function handleSignOut() {
  const synced = await flush();
  Alert.alert(
    "Sign out",
    synced
      ? "Sign out of this device?"
      : "Unsynced changes will be lost. Sign out?",
    [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign out",
        style: "destructive",
        onPress: () => {
          syncReminders([]);
          signOut();
        },
      },
    ],
  );
}
const Tab = createBottomTabNavigator();
const TAB_ICONS = {
  Tracker: "📅",
  ToDo: "📝",
  Dashboard: "📊",
  "Month View": "📆",
  Setup: "⚙️",
};
function AppShell() {
  const { themeObj, toggleTheme } = useApp();
  const t = themeObj;
  const insets = useSafeAreaInsets();
  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={{ flex: 1, backgroundColor: t.bg }}
    >
      <StatusBar
        barStyle={t.name === "light" ? "dark-content" : "light-content"}
        backgroundColor={t.bg}
      />
      {/* HEADER */}
      <View
        style={[
          styles.header,
          { backgroundColor: t.bg, borderBottomColor: t.border },
        ]}
      >
        <View>
          <Text style={[styles.headerTitle, { color: t.accentLight }]}>
            Activity Tracker
          </Text>
          <Text style={[styles.headerSub, { color: t.textLight }]}>
            Track your daily & weekly habits
          </Text>
        </View>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <TouchableOpacity
            onPress={handleSignOut}
            style={[styles.themeBtn, { borderColor: t.border }]}
          >
            <Text style={{ color: t.text, fontSize: 12 }}>Sign out</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={toggleTheme}
            style={[styles.themeBtn, { borderColor: t.border }]}
          >
            <Text style={{ color: t.text, fontSize: 12 }}>{t.label}</Text>
          </TouchableOpacity>
        </View>
      </View>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarStyle: {
            backgroundColor: t.navBg,
            borderTopColor: t.border,
            borderTopWidth: 1,
            paddingBottom: 6 + insets.bottom,
            paddingTop: 6,
            height: 62 + insets.bottom,
          },
          tabBarActiveTintColor: t.navActiveText,
          tabBarInactiveTintColor: t.textLight,
          tabBarActiveBackgroundColor: "transparent",
          tabBarLabel: ({ focused, color }) => (
            <Text
              style={{
                color,
                fontSize: 10,
                fontWeight: focused ? "700" : "400",
              }}
            >
              {route.name}
            </Text>
          ),
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 18, opacity: focused ? 1 : 0.6 }}>
              {TAB_ICONS[route.name]}
            </Text>
          ),
          tabBarItemStyle: {
            borderRadius: 10,
            marginHorizontal: 2,
            backgroundColor: "transparent",
          },
        })}
      >
        <Tab.Screen name="Tracker" component={TrackerScreen} />
        <Tab.Screen name="ToDo" component={TodoScreen} />
        <Tab.Screen name="Dashboard" component={DashboardScreen} />
        <Tab.Screen name="Month View" component={MonthViewScreen} />
        <Tab.Screen name="Setup" component={SetupScreen} />
      </Tab.Navigator>
    </SafeAreaView>
  );
}
export default function App() {
  const [userId, setUserId] = useState(undefined);
  const [readyFor, setReadyFor] = useState(null);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_, session) =>
      setUserId(session?.user.id ?? null),
    );
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!userId) return setReadyFor(null);
    // deferred: Supabase calls must not run inside the auth callback
    const timer = setTimeout(
      () => start(userId).finally(() => setReadyFor(userId)),
      0,
    );
    return () => clearTimeout(timer);
  }, [userId]);
  if (userId === null) return <AuthScreen />;
  if (!userId || readyFor !== userId)
    return (
      <ActivityIndicator
        size="large"
        color="#7c3aed"
        style={{ flex: 1, backgroundColor: "#1c022d" }}
      />
    );
  return (
    <SafeAreaProvider>
      <AppProvider>
        <NavigationContainer>
          <AppShell />
        </NavigationContainer>
      </AppProvider>
    </SafeAreaProvider>
  );
}
const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  headerSub: {
    fontSize: 11,
    marginTop: 1,
  },
  themeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
});
