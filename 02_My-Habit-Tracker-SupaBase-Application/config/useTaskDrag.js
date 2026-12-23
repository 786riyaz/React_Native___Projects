// Long-press drag and drop for tasks, within and between categories
import { useRef, useState } from "react";
import { Animated, Vibration } from "react-native";

const EDGE = 90; // auto-scroll zone near top and bottom
const STEP = 12;

const measure = (node) =>
  new Promise((done) =>
    node ? node.measureInWindow((x, y, w, h) => done({ y, h })) : done(null),
  );

export function useTaskDrag(setTodos) {
  const [drag, setDrag] = useState(null); // { todo, category, beforeId }
  const scrollRef = useRef(null);
  const boxRef = useRef(null);
  const cards = useRef(new Map());
  const sections = useRef(new Map());
  const scrollY = useRef(0);
  const s = useRef(null); // live values while dragging
  const ghostY = useRef(new Animated.Value(0)).current;

  const refFor = (map, key) => (node) =>
    node ? map.current.set(key, node) : map.current.delete(key);

  const locate = () => {
    const cur = s.current;
    if (!cur?.layout) return;
    const y = cur.y + scrollY.current - cur.startScroll;
    const { layout } = cur;
    const distance = (r) =>
      y < r.y ? r.y - y : y > r.y + r.h ? y - r.y - r.h : 0;
    const [category] = [...layout.sections].sort(
      (a, b) => distance(a[1]) - distance(b[1]),
    )[0];
    const before = layout.cards
      .filter((c) => c.category === category && c.id !== cur.todo.id)
      .sort((a, b) => a.y - b.y)
      .find((c) => y < c.y + c.h / 2);
    cur.category = category;
    cur.beforeId = before?.id ?? null;
    setDrag({ todo: cur.todo, category, beforeId: cur.beforeId });
  };

  const move = (pageY) => {
    s.current.y = pageY;
    ghostY.setValue(pageY - s.current.top - 30);
    locate();
  };

  const finish = (drop) => {
    const cur = s.current;
    if (!cur) return;
    clearInterval(cur.timer);
    s.current = null;
    setDrag(null);
    if (!drop || !cur.moved || !cur.category) return;
    setTodos((prev) => {
      const rest = prev.filter((t) => t.id !== cur.todo.id);
      const current = prev.find((t) => t.id === cur.todo.id);
      if (!current) return prev;
      let at = rest.findIndex((t) => t.id === cur.beforeId);
      if (at < 0) {
        // end of the target category
        const last = rest.map((t) => t.category).lastIndexOf(cur.category);
        at = last < 0 ? rest.length : last + 1;
      }
      rest.splice(at, 0, { ...current, category: cur.category });
      return rest;
    });
  };

  const start = async (todo, pageY) => {
    Vibration.vibrate(40);
    const cur = { todo, y: pageY, startScroll: scrollY.current, top: 0 };
    s.current = cur;
    setDrag({ todo, category: todo.category, beforeId: null });
    const box = await measure(boxRef.current);
    const read = (map) =>
      Promise.all(
        [...map.current].map(async ([key, node]) => [key, await measure(node)]),
      );
    const [cardRects, sectionRects] = await Promise.all([
      read(cards),
      read(sections),
    ]);
    if (s.current !== cur || !box) return;
    cur.top = box.y;
    cur.layout = {
      sections: sectionRects,
      cards: cardRects.map(([key, r]) => {
        const [category, id] = key.split("|");
        return { category, id: Number(id), ...r };
      }),
    };
    ghostY.setValue(cur.y - box.y - 30);
    cur.timer = setInterval(() => {
      const dir =
        cur.y < box.y + EDGE ? -1 : cur.y > box.y + box.h - EDGE ? 1 : 0;
      if (!dir || !cur.moved) return;
      const next = Math.max(0, scrollY.current + dir * STEP);
      scrollRef.current?.scrollTo({ y: next, animated: false });
    }, 16);
  };

  // raw touch events keep arriving even though the long press started on a child
  const touch = {
    onTouchMove: (e) => {
      if (!s.current) return;
      const { pageY } = e.nativeEvent;
      if (!s.current.moved && Math.abs(pageY - s.current.y) < 4) return;
      s.current.moved = true;
      move(pageY);
    },
    onTouchEnd: () => finish(true),
    onTouchCancel: () => finish(false),
  };

  const onScroll = (e) => {
    scrollY.current = e.nativeEvent.contentOffset.y;
    if (s.current) locate();
  };

  return {
    drag,
    start,
    touch,
    onScroll,
    ghostY,
    scrollRef,
    boxRef,
    cardRef: (category, id) => refFor(cards, `${category}|${id}`),
    sectionRef: (category) => refFor(sections, category),
  };
}
