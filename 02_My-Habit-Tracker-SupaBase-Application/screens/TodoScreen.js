// screens/TodoScreen.js
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  Vibration,
  View,
} from "react-native";
import { useApp } from "../config/AppContext";
import { dueLabel, isOverdue, toDate, toTime } from "../config/due";
import { requestPermission } from "../config/reminders";
import { confirmAction } from "../utils/confirm";
import { useTaskDrag } from "../config/useTaskDrag";
const CATEGORIES = ["Learning", "Notes", "Doubt", "Work", "Personal"];
const CATEGORY_ICONS = {
  Learning: "📚",
  Notes: "📄",
  Doubt: "❓",
  Work: "💼",
  Personal: "👤",
};
const CATEGORY_COLORS = {
  Learning: "#0ea5e9",
  Notes: "#a855f7",
  Doubt: "#f59e0b",
  Work: "#7c3aed",
  Personal: "#64748b",
};
let DateTimePicker = null;
if (Platform.OS !== "web")
  DateTimePicker = require("@react-native-community/datetimepicker").default;
function TaskModal({ visible, onClose, onSave, editingTodo, t }) {
  const [taskText, setTaskText] = useState("");
  const [category, setCategory] = useState("Learning");
  const [due, setDueDate] = useState("");
  const [dueTime, setDueTime] = useState("");
  const [picker, setPicker] = useState(null); // "date" | "time"
  // while typing, the sheet moves to the top so the keyboard cannot cover it
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const sub = Keyboard.addListener("keyboardDidHide", () => setTyping(false));
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!visible) return;
    setTaskText(editingTodo?.task || "");
    setCategory(editingTodo?.category || "Learning");
    setDueDate(editingTodo?.due || "");
    setDueTime(editingTodo?.dueTime || "");
    setPicker(null);
    setTyping(true); // the task field is auto-focused
  }, [visible, editingTodo]);

  const onPick = (event, value) => {
    const mode = picker;
    setPicker(null);
    if (event.type === "dismissed" || !value) return;
    if (mode === "date") setDueDate(toDate(value));
    else {
      setDueTime(toTime(value));
      if (!due) setDueDate(toDate(new Date()));
    }
  };

  const field = (mode, icon, label, value, placeholder, clear) => (
    <View style={{ flex: 1 }}>
      <Text style={[styles.label, { color: t.textLight }]}>{label}</Text>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          borderWidth: 1,
          borderRadius: 12,
          borderColor: t.border,
          backgroundColor: t.inputBg,
        }}
      >
        <TouchableOpacity
          style={{ flex: 1, padding: 12 }}
          onPress={() => {
            Keyboard.dismiss();
            setTyping(false);
            setPicker(mode);
          }}
        >
          <Text
            numberOfLines={1}
            style={{ color: value ? t.inputText : t.textLight, fontSize: 13 }}
          >
            {icon} {value || placeholder}
          </Text>
        </TouchableOpacity>
        {!!value && (
          <TouchableOpacity
            onPress={clear}
            style={{ padding: 10 }}
            accessibilityLabel={`Clear ${label}`}
          >
            <Text style={{ color: t.textLight }}>✕</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable
        style={[
          styles.overlay,
          typing && { justifyContent: "flex-start", paddingTop: 40 },
        ]}
        onPress={onClose}
      >
        <Pressable
          style={[
            styles.sheet,
            { backgroundColor: t.cardBg, borderColor: t.border },
            typing && {
              maxHeight: "55%",
              borderRadius: 26,
              borderBottomWidth: 1,
            },
          ]}
          onPress={() => {}}
        >
          <ScrollView keyboardShouldPersistTaps="handled">
            <View style={styles.sheetHandle} />
            <Text style={[styles.sheetTitle, { color: t.accentLight }]}>
              {editingTodo ? "✎  Edit Task" : "＋  New Task"}
            </Text>
            <Text style={[styles.label, { color: t.textLight }]}>Task</Text>
            <TextInput
              style={[
                styles.textArea,
                {
                  backgroundColor: t.inputBg,
                  color: t.inputText,
                  borderColor: t.border,
                },
              ]}
              placeholder="What needs to be done?"
              placeholderTextColor={t.textLight}
              value={taskText}
              onChangeText={setTaskText}
              multiline
              numberOfLines={3}
              autoFocus
              onPressIn={() => setTyping(true)}
              onFocus={() => setTyping(true)}
              blurOnSubmit
            />
            <Text style={[styles.label, { color: t.textLight }]}>Category</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 14 }}
            >
              <View
                style={{ flexDirection: "row", gap: 8, paddingVertical: 2 }}
              >
                {CATEGORIES.map((cat) => {
                  const active = category === cat;
                  return (
                    <TouchableOpacity
                      key={cat}
                      onPress={() => setCategory(cat)}
                      style={[
                        styles.catChipSm,
                        {
                          backgroundColor: active
                            ? CATEGORY_COLORS[cat]
                            : t.inputBg,
                          borderColor: active ? CATEGORY_COLORS[cat] : t.border,
                        },
                      ]}
                    >
                      <Text style={{ fontSize: 13 }}>
                        {CATEGORY_ICONS[cat]}
                      </Text>
                      <Text
                        style={{
                          fontSize: 11,
                          color: active ? "#fff" : t.text,
                          fontWeight: "700",
                        }}
                      >
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>
            <View style={{ flexDirection: "row", gap: 10, marginBottom: 6 }}>
              {field(
                "date",
                "📅",
                "Due date",
                due && dueLabel({ due }),
                "Optional",
                () => {
                  setDueDate("");
                  setDueTime("");
                },
              )}
              {field(
                "time",
                "🕐",
                "Time",
                dueTime &&
                  dueLabel({ due: due || toDate(new Date()), dueTime }).split(
                    ", ",
                  )[1],
                "Optional",
                () => setDueTime(""),
              )}
            </View>
            <Text
              style={{ color: t.textLight, fontSize: 11, marginBottom: 14 }}
            >
              {due
                ? `🔔 Reminder at ${dueTime ? "the set time" : "9:00 AM"}`
                : "No reminder without a date"}
            </Text>
            {picker && DateTimePicker && (
              <DateTimePicker
                mode={picker}
                value={
                  new Date(
                    `${due || toDate(new Date())}T${dueTime || "09:00"}:00`,
                  )
                }
                onChange={onPick}
              />
            )}
            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={[
                  styles.saveBtn,
                  {
                    backgroundColor: t.accent,
                    opacity: taskText.trim() ? 1 : 0.4,
                  },
                ]}
                onPress={() => {
                  if (!taskText.trim()) return;
                  onSave({
                    task: taskText.trim(),
                    category,
                    due,
                    dueTime,
                  });
                  onClose();
                }}
                disabled={!taskText.trim()}
              >
                <Text style={styles.saveBtnText}>
                  {editingTodo ? "Save Changes" : "Add Task"}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.cancelBtn, { borderColor: t.border }]}
                onPress={onClose}
              >
                <Text style={[styles.cancelBtnText, { color: t.text }]}>
                  Cancel
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
function TodoItem({
  todo,
  onToggle,
  onDelete,
  onEdit,
  onDrag,
  accentColor,
  t,
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const handleToggle = () => {
    if (Platform.OS !== "web") Vibration.vibrate(25);
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.96,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 120,
        useNativeDriver: true,
      }),
    ]).start();
    onToggle();
  };
  const overdue = isOverdue(todo);
  const dueSoon =
    !overdue && !todo.completed && todo.due === toDate(new Date());
  const label = dueLabel(todo);

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <View
        style={[
          styles.todoItem,
          {
            backgroundColor: todo.completed
              ? "rgba(22,163,74,0.10)"
              : overdue
                ? "rgba(239,68,68,0.07)"
                : t.checkRowBg,
            borderColor: todo.completed
              ? "rgba(22,163,74,0.35)"
              : overdue
                ? "rgba(239,68,68,0.5)"
                : t.checkRowBorder,
            borderLeftColor: todo.completed
              ? "#16a34a"
              : overdue
                ? "#ef4444"
                : accentColor,
          },
        ]}
      >
        <TouchableOpacity
          onPress={handleToggle}
          style={[
            styles.checkbox,
            {
              borderColor: todo.completed ? "#16a34a" : accentColor,
              backgroundColor: todo.completed ? "#16a34a" : "transparent",
            },
          ]}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          {todo.completed && (
            <Text style={{ color: "#fff", fontSize: 14, fontWeight: "900" }}>
              ✓
            </Text>
          )}
        </TouchableOpacity>
        <Pressable
          style={{ flex: 1 }}
          onPress={handleToggle}
          onLongPress={(e) => onDrag(e.nativeEvent.pageY)}
          delayLongPress={300}
        >
          <Text
            style={[
              styles.todoText,
              { color: t.text },
              todo.completed && {
                textDecorationLine: "line-through",
                color: t.textLight,
                opacity: 0.6,
              },
            ]}
            numberOfLines={3}
          >
            {todo.task}
          </Text>
          {!!label && (
            <View
              style={[
                styles.dueBadge,
                {
                  borderColor: overdue
                    ? "#ef4444"
                    : dueSoon
                      ? "#f59e0b"
                      : t.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.dueText,
                  {
                    color: overdue
                      ? "#ef4444"
                      : dueSoon
                        ? "#f59e0b"
                        : t.textLight,
                  },
                ]}
              >
                {overdue ? "🔴 Overdue · " : "📅 "}
                {label}
              </Text>
            </View>
          )}
        </Pressable>
        <View style={styles.actions}>
          <TouchableOpacity
            onPress={onEdit}
            style={[
              styles.actionBtn,
              {
                backgroundColor: "rgba(168,85,247,0.12)",
                borderColor: "rgba(168,85,247,0.35)",
              },
            ]}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={{ fontSize: 14, color: "#a855f7" }}>✎</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={onDelete}
            style={[
              styles.actionBtn,
              {
                backgroundColor: "rgba(239,68,68,0.12)",
                borderColor: "rgba(239,68,68,0.35)",
              },
            ]}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={{ color: "#ef4444", fontSize: 14, fontWeight: "700" }}>
              ✕
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );
}
// ── API helpers for todos ─────────────────────────────────────────────────────
export default function TodoScreen() {
  const { themeObj, todos, setTodos } = useApp();
  const t = themeObj;
  const [modalVisible, setModal] = useState(false);
  const [editingTodo, setEditing] = useState(null);
  useEffect(() => {
    if (Platform.OS !== "web") requestPermission();
  }, []);
  const openAdd = () => {
    setEditing(null);
    setModal(true);
  };
  const openEdit = (todo) => {
    setEditing(todo);
    setModal(true);
  };
  const handleSave = ({ task, category, due, dueTime }) => {
    if (editingTodo) {
      const changes = {
        task,
        category,
        due,
        dueTime,
        updatedAt: new Date().toISOString(),
      };
      setTodos((p) =>
        p.map((i) => (i.id === editingTodo.id ? { ...i, ...changes } : i)),
      );
    } else {
      if (Platform.OS !== "web") Vibration.vibrate(20);
      const item = {
        id: Date.now(),
        task,
        category,
        due,
        dueTime,
        completed: false,
        createdAt: new Date().toISOString(),
      };
      setTodos((p) => [item, ...p]);
    }
  };
  const dnd = useTaskDrag(setTodos);

  const toggleComplete = (id) =>
    setTodos((p) =>
      p.map((i) => (i.id === id ? { ...i, completed: !i.completed } : i)),
    );
  const deleteTodo = (id) => {
    confirmAction("Delete Task", "Remove this task?", () => {
      if (Platform.OS !== "web") Vibration.vibrate(30);
      setTodos((p) => p.filter((i) => i.id !== id));
    });
  };
  const grouped = CATEGORIES.reduce((acc, cat) => {
    acc[cat] = todos.filter((i) => i.category === cat);
    return acc;
  }, {});
  const totalCount = todos.length,
    completedCount = todos.filter((i) => i.completed).length;
  const overdueCount = todos.filter((i) => !i.completed && isOverdue(i)).length;
  return (
    <>
      <View
        style={{ flex: 1 }}
        ref={dnd.boxRef}
        collapsable={false}
        {...dnd.touch}
      >
        <ScrollView
          ref={dnd.scrollRef}
          scrollEnabled={!dnd.drag}
          onScroll={dnd.onScroll}
          scrollEventThrottle={16}
          style={[styles.container, { backgroundColor: t.bg }]}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View
            style={[
              styles.headerCard,
              { backgroundColor: t.cardBg, borderColor: t.border },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: t.accentLight }]}>
                📝 My ToDo List
              </Text>
              {totalCount > 0 && (
                <Text style={[styles.headerSub, { color: t.textLight }]}>
                  {completedCount} of {totalCount} complete
                  {overdueCount > 0 ? `  ·  🔴 ${overdueCount} overdue` : ""}
                </Text>
              )}
            </View>
            <View style={styles.badges}>
              {totalCount > 0 && (
                <View
                  style={[
                    styles.badge,
                    {
                      backgroundColor: "rgba(168,85,247,0.15)",
                      borderColor: t.accent,
                    },
                  ]}
                >
                  <Text style={[styles.badgeText, { color: t.accent }]}>
                    {totalCount}
                  </Text>
                </View>
              )}
              {completedCount > 0 && (
                <View
                  style={[
                    styles.badge,
                    {
                      backgroundColor: "rgba(22,163,74,0.15)",
                      borderColor: "#16a34a",
                    },
                  ]}
                >
                  <Text style={[styles.badgeText, { color: "#16a34a" }]}>
                    ✓ {completedCount}
                  </Text>
                </View>
              )}
              {overdueCount > 0 && (
                <View
                  style={[
                    styles.badge,
                    {
                      backgroundColor: "rgba(239,68,68,0.15)",
                      borderColor: "#ef4444",
                    },
                  ]}
                >
                  <Text style={[styles.badgeText, { color: "#ef4444" }]}>
                    🔴 {overdueCount}
                  </Text>
                </View>
              )}
            </View>
          </View>
          <TouchableOpacity
            style={[styles.addFab, { backgroundColor: t.accent }]}
            onPress={openAdd}
            activeOpacity={0.8}
          >
            <Text style={styles.addFabText}>＋ Add New Task</Text>
          </TouchableOpacity>
          {totalCount > 1 && (
            <Text
              style={{ color: t.textLight, fontSize: 11, textAlign: "center" }}
            >
              Hold a task, then drag to reorder or move it
            </Text>
          )}
          {CATEGORIES.map((category) => {
            const items = grouped[category],
              color = CATEGORY_COLORS[category];
            const doneCount = items.filter((i) => i.completed).length;
            const overdueIn = items.filter(
              (i) => !i.completed && isOverdue(i),
            ).length;
            return (
              <View
                key={category}
                ref={dnd.sectionRef(category)}
                collapsable={false}
                style={[
                  styles.card,
                  { backgroundColor: t.cardBg, borderColor: t.border },
                  dnd.drag?.category === category && {
                    borderColor: color,
                    borderWidth: 2,
                  },
                ]}
              >
                <View
                  style={[styles.catHeader, { borderBottomColor: t.border }]}
                >
                  <View style={[styles.catDot, { backgroundColor: color }]} />
                  <Text style={[styles.catTitle, { color }]}>
                    {CATEGORY_ICONS[category]} {category}
                  </Text>
                  {overdueIn > 0 && (
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: "700",
                        color: "#ef4444",
                      }}
                    >
                      🔴 {overdueIn}
                    </Text>
                  )}
                  {items.length > 0 && (
                    <Text
                      style={[
                        styles.catProgress,
                        {
                          color:
                            doneCount === items.length
                              ? "#16a34a"
                              : t.textLight,
                        },
                      ]}
                    >
                      {doneCount}/{items.length}
                    </Text>
                  )}
                  <View
                    style={[
                      styles.countBadge,
                      { backgroundColor: `${color}22`, borderColor: color },
                    ]}
                  >
                    <Text style={{ color, fontSize: 11, fontWeight: "800" }}>
                      {items.length}
                    </Text>
                  </View>
                </View>
                {items.length > 0 && (
                  <View
                    style={[styles.miniBarBg, { backgroundColor: t.border }]}
                  >
                    <View
                      style={[
                        styles.miniBarFill,
                        {
                          width: `${(doneCount / items.length) * 100}%`,
                          backgroundColor: color,
                        },
                      ]}
                    />
                  </View>
                )}
                {items.length === 0 ? (
                  <View style={styles.emptyState}>
                    <Text style={{ fontSize: 26 }}>📭</Text>
                    <Text style={[styles.emptyText, { color: t.textLight }]}>
                      No tasks yet
                    </Text>
                    <TouchableOpacity
                      onPress={openAdd}
                      style={[styles.emptyAddBtn, { borderColor: color }]}
                    >
                      <Text style={{ color, fontSize: 12, fontWeight: "700" }}>
                        ＋ Add {category} task
                      </Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={styles.list}>
                    {items.map((todo) => (
                      <View
                        key={todo.id}
                        ref={dnd.cardRef(category, todo.id)}
                        collapsable={false}
                        style={{
                          borderTopWidth: 3,
                          borderTopColor:
                            dnd.drag?.beforeId === todo.id
                              ? t.accent
                              : "transparent",
                          opacity: dnd.drag?.todo.id === todo.id ? 0.35 : 1,
                        }}
                      >
                        <TodoItem
                          key={todo.id}
                          todo={todo}
                          accentColor={color}
                          t={t}
                          onToggle={() => toggleComplete(todo.id)}
                          onDelete={() => deleteTodo(todo.id)}
                          onEdit={() => openEdit(todo)}
                          onDrag={(y) => dnd.start(todo, y)}
                        />
                      </View>
                    ))}
                  </View>
                )}
              </View>
            );
          })}
        </ScrollView>
        {dnd.drag && (
          <Animated.View
            pointerEvents="none"
            style={{
              position: "absolute",
              left: 24,
              right: 24,
              top: 0,
              transform: [{ translateY: dnd.ghostY }],
              padding: 16,
              borderRadius: 14,
              borderWidth: 2,
              borderColor: t.accent,
              backgroundColor: t.bg,
              elevation: 8,
              opacity: 0.95,
            }}
          >
            <Text
              numberOfLines={1}
              style={{ color: t.text, fontWeight: "700" }}
            >
              ☰ {dnd.drag.todo.task}
            </Text>
          </Animated.View>
        )}
      </View>
      <TaskModal
        visible={modalVisible}
        onClose={() => setModal(false)}
        onSave={handleSave}
        editingTodo={editingTodo}
        t={t}
      />
    </>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 14, paddingBottom: 60, gap: 12 },
  headerCard: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: { fontSize: 20, fontWeight: "800", letterSpacing: -0.4 },
  headerSub: { fontSize: 12, marginTop: 3 },
  badges: {
    flexDirection: "row",
    gap: 6,
    flexWrap: "wrap",
    justifyContent: "flex-end",
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  badgeText: { fontSize: 12, fontWeight: "700" },
  addFab: {
    borderRadius: 16,
    padding: 15,
    alignItems: "center",
    shadowColor: "#7c3aed",
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
  },
  addFabText: {
    color: "#f9fafb",
    fontWeight: "800",
    fontSize: 16,
    letterSpacing: 0.3,
  },
  card: {
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  catHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  catDot: { width: 9, height: 9, borderRadius: 5 },
  catTitle: { fontSize: 15, fontWeight: "700", flex: 1 },
  catProgress: { fontSize: 12, fontWeight: "600" },
  countBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  miniBarBg: {
    height: 3,
    borderRadius: 999,
    marginBottom: 10,
    overflow: "hidden",
  },
  miniBarFill: { height: 3, borderRadius: 999 },
  emptyState: { alignItems: "center", paddingVertical: 18, gap: 6 },
  emptyText: { fontSize: 14, fontWeight: "600" },
  emptyAddBtn: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1.5,
    marginTop: 4,
  },
  list: { gap: 8 },
  todoItem: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 13,
    padding: 12,
    borderWidth: 1,
    borderLeftWidth: 4,
    gap: 10,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2.5,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  todoText: { fontSize: 13, fontWeight: "500", lineHeight: 20 },
  dueBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: "flex-start",
    marginTop: 4,
  },
  dueText: { fontSize: 11 },
  actions: { flexDirection: "column", gap: 5, flexShrink: 0 },
  actionBtn: {
    width: 34,
    height: 34,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.65)",
  },
  sheet: {
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    padding: 20,
    paddingTop: 12,
    borderWidth: 1,
    borderBottomWidth: 0,
    maxHeight: "94%",
    shadowColor: "#000",
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 18,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(148,163,184,0.4)",
    alignSelf: "center",
    marginBottom: 18,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.3,
    marginBottom: 16,
  },
  label: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: 7,
  },
  textArea: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    fontSize: 14,
    fontWeight: "500",
    minHeight: 72,
    textAlignVertical: "top",
    marginBottom: 14,
  },
  catChipSm: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1.5,
  },
  reminderToggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  toggleBtn: {
    width: 48,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    justifyContent: "center",
    position: "relative",
  },
  toggleCircle: {
    position: "absolute",
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  reminderBox: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    marginBottom: 12,
  },
  dueLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    marginBottom: 10,
  },
  dueLabelText: { flex: 1, fontSize: 14, fontWeight: "700" },
  noDueHint: { fontSize: 13, marginBottom: 8, fontStyle: "italic" },
  subLabel: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  timeToggleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 12,
    padding: 11,
    borderWidth: 1,
    marginBottom: 6,
  },
  timeToggleText: { flex: 1, fontSize: 15, fontWeight: "700" },
  modalBtns: { flexDirection: "row", gap: 10, marginTop: 14 },
  saveBtn: { flex: 1, borderRadius: 14, padding: 14, alignItems: "center" },
  saveBtnText: { color: "#f9fafb", fontWeight: "800", fontSize: 15 },
  cancelBtn: {
    flex: 1,
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    borderWidth: 1,
  },
  cancelBtnText: { fontWeight: "700", fontSize: 14 },
});
