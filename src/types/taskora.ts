export type Priority = 'high' | 'medium' | 'low';
export type TaskStatus = 'pending' | 'completed';
export type CategoryColor = 'indigo' | 'emerald' | 'amber' | 'rose' | 'sky' | 'violet';
export type AppView = 'overview' | 'tasks' | 'calendar' | 'analytics';
export type ThemeMode = 'light' | 'dark';

export interface Task {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  priority: Priority;
  status: TaskStatus;
  dueDate: string; // YYYY-MM-DD local calendar date
  dueTime?: string; // HH:mm optional local time
  createdAt: string; // ISO timestamp
  completedAt?: string; // ISO timestamp
}

export interface Category {
  id: string;
  name: string;
  color: CategoryColor;
}

export interface UserPreferences {
  theme: ThemeMode;
  defaultView: AppView;
}

export interface TaskoraStore {
  version: 1;
  tasks: Task[];
  categories: Category[];
  preferences: UserPreferences;
}

export type StatusFilter = 'all' | 'pending' | 'completed' | 'overdue';
export type DateFilterPreset = 'all' | 'today' | 'next7' | 'overdue' | 'past' | 'custom';
export type PriorityFilter = 'all' | Priority;
export type SortOption = 'dueDate' | 'priority' | 'createdAt' | 'title';

export interface TaskFilterState {
  search: string;
  status: StatusFilter;
  datePreset: DateFilterPreset;
  customDate: string;
  categoryIds: string[];
  priority: PriorityFilter;
  sortBy: SortOption;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'info' | 'success' | 'undo' | 'error';
  undoTask?: Task;
  createdAt: number;
}
