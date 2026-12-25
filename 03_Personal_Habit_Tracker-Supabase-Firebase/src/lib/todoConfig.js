import { toDate } from './due';
export const CATEGORIES = ['Learning', 'Notes', 'Doubt', 'Work', 'Personal'];
export const SMART = ['Tasks', 'Important', 'Planned'];

export const ICONS = {
  Tasks: '🏠',
  Important: '☆',
  Planned: '🗓️',
  Learning: '📚',
  Notes: '📄',
  Doubt: '❓',
  Work: '💼',
  Personal: '👤',
};

export const COLORS = {
  Learning: '#0ea5e9',
  Notes: '#a855f7',
  Doubt: '#f59e0b',
  Work: '#6366f1',
  Personal: '#22c55e',
};

export const today = () => toDate(new Date());

export function inView(t, view) {
  if (view === 'Tasks') return true;
  if (view === 'Important') return !!t.important;
  if (view === 'Planned') return !!t.due;
  return t.category === view;
}
