import {
  AppView,
  Category,
  CategoryColor,
  Priority,
  Task,
  TaskoraStore,
  UserPreferences,
} from '../types/taskora';
import { addDaysToLocalDate, getTodayLocalDate, isValidYYYYMMDD } from './date';

export const STORAGE_KEY = 'taskora_data_v1';

export const CATEGORY_COLOR_OPTIONS: CategoryColor[] = [
  'indigo',
  'emerald',
  'amber',
  'rose',
  'sky',
  'violet',
];

export const CATEGORY_COLOR_TOKENS: Record<
  CategoryColor,
  {
    label: string;
    dot: string;
    text: string;
    activeChip: string;
    ring: string;
    bar: string;
  }
> = {
  indigo: {
    label: 'Indigo',
    dot: 'bg-indigo-500',
    text: 'text-indigo-700 dark:text-indigo-300',
    activeChip:
      'bg-indigo-50 text-indigo-700 border-indigo-300 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/40',
    ring: 'ring-indigo-500/40',
    bar: 'bg-indigo-500',
  },
  emerald: {
    label: 'Emerald',
    dot: 'bg-emerald-500',
    text: 'text-emerald-700 dark:text-emerald-300',
    activeChip:
      'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/40',
    ring: 'ring-emerald-500/40',
    bar: 'bg-emerald-500',
  },
  amber: {
    label: 'Amber',
    dot: 'bg-amber-500',
    text: 'text-amber-700 dark:text-amber-300',
    activeChip:
      'bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/40',
    ring: 'ring-amber-500/40',
    bar: 'bg-amber-500',
  },
  rose: {
    label: 'Rose',
    dot: 'bg-rose-500',
    text: 'text-rose-700 dark:text-rose-300',
    activeChip:
      'bg-rose-50 text-rose-700 border-rose-300 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/40',
    ring: 'ring-rose-500/40',
    bar: 'bg-rose-500',
  },
  sky: {
    label: 'Sky',
    dot: 'bg-sky-500',
    text: 'text-sky-700 dark:text-sky-300',
    activeChip:
      'bg-sky-50 text-sky-700 border-sky-300 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/40',
    ring: 'ring-sky-500/40',
    bar: 'bg-sky-500',
  },
  violet: {
    label: 'Violet',
    dot: 'bg-violet-500',
    text: 'text-violet-700 dark:text-violet-300',
    activeChip:
      'bg-violet-50 text-violet-700 border-violet-300 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/40',
    ring: 'ring-violet-500/40',
    bar: 'bg-violet-500',
  },
};

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-work', name: 'Work', color: 'indigo' },
  { id: 'cat-personal', name: 'Personal', color: 'sky' },
  { id: 'cat-health', name: 'Health', color: 'emerald' },
  { id: 'cat-learning', name: 'Learning', color: 'violet' },
  { id: 'cat-finance', name: 'Finance', color: 'amber' },
];

export function getDefaultPreferences(): UserPreferences {
  const prefersDark =
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  return {
    theme: prefersDark ? 'dark' : 'light',
    defaultView: 'overview',
  };
}

function isoAtLocalDate(dateStr: string, hour = 17, minute = 0): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d, hour, minute, 0, 0).toISOString();
}

export function createSampleTasks(): Task[] {
  const today = getTodayLocalDate();
  const dMinus4 = addDaysToLocalDate(today, -4);
  const dMinus3 = addDaysToLocalDate(today, -3);
  const dMinus2 = addDaysToLocalDate(today, -2);
  const dMinus1 = addDaysToLocalDate(today, -1);
  const dPlus1 = addDaysToLocalDate(today, 1);
  const dPlus2 = addDaysToLocalDate(today, 2);
  const dPlus4 = addDaysToLocalDate(today, 4);
  const dPlus6 = addDaysToLocalDate(today, 6);

  return [
    {
      id: generateId(),
      title: 'Finalize Q4 product roadmap slides',
      description: 'Align milestone dates with engineering leads and export clean PDF deck for leadership sync.',
      categoryId: 'cat-work',
      priority: 'high',
      status: 'pending',
      dueDate: dMinus2,
      dueTime: '11:00',
      createdAt: isoAtLocalDate(dMinus4, 9, 30),
    },
    {
      id: generateId(),
      title: 'Reconcile monthly utility & SaaS invoices',
      description: 'Verify auto-debits and tag deductible software subscriptions in spreadsheet.',
      categoryId: 'cat-finance',
      priority: 'medium',
      status: 'pending',
      dueDate: dMinus1,
      createdAt: isoAtLocalDate(dMinus3, 14, 15),
    },
    {
      id: generateId(),
      title: 'Review design system accessibility audit',
      description: 'Verify contrast ratios for dark mode cards and focus ring visibility across form controls.',
      categoryId: 'cat-work',
      priority: 'high',
      status: 'completed',
      dueDate: dMinus3,
      dueTime: '16:00',
      createdAt: isoAtLocalDate(dMinus4, 10, 0),
      completedAt: isoAtLocalDate(dMinus3, 15, 20),
    },
    {
      id: generateId(),
      title: '45-minute strength & mobility workout',
      description: 'Upper body compound lifts followed by 10 minutes of thoracic stretching.',
      categoryId: 'cat-health',
      priority: 'medium',
      status: 'completed',
      dueDate: dMinus2,
      dueTime: '07:30',
      createdAt: isoAtLocalDate(dMinus3, 20, 0),
      completedAt: isoAtLocalDate(dMinus2, 8, 25),
    },
    {
      id: generateId(),
      title: 'Complete TypeScript generics deep-dive module',
      description: 'Practice conditional types and mapped type inference patterns with utility exercises.',
      categoryId: 'cat-learning',
      priority: 'low',
      status: 'completed',
      dueDate: dMinus1,
      createdAt: isoAtLocalDate(dMinus2, 18, 0),
      completedAt: isoAtLocalDate(dMinus1, 19, 45),
    },
    {
      id: generateId(),
      title: 'Weekly sprint standup & blocker triage',
      description: 'Prepare concise status updates and flag API dependency risks before 10 AM.',
      categoryId: 'cat-work',
      priority: 'high',
      status: 'completed',
      dueDate: today,
      dueTime: '09:30',
      createdAt: isoAtLocalDate(dMinus1, 16, 30),
      completedAt: isoAtLocalDate(today, 9, 50),
    },
    {
      id: generateId(),
      title: 'Ship customer onboarding checklist improvements',
      description: 'Tighten empty state copy and verify keyboard navigation across step indicators.',
      categoryId: 'cat-work',
      priority: 'high',
      status: 'pending',
      dueDate: today,
      dueTime: '16:30',
      createdAt: isoAtLocalDate(dMinus1, 11, 0),
    },
    {
      id: generateId(),
      title: 'Pick up fresh groceries & meal prep ingredients',
      description: 'Oats, berries, spinach, extra-virgin olive oil, lentils, and sourdough.',
      categoryId: 'cat-personal',
      priority: 'medium',
      status: 'pending',
      dueDate: today,
      dueTime: '18:30',
      createdAt: isoAtLocalDate(today, 8, 15),
    },
    {
      id: generateId(),
      title: 'Evening 5km outdoor tempo run',
      description: 'Keep cadence steady and log heart-rate recovery after cooldown walk.',
      categoryId: 'cat-health',
      priority: 'medium',
      status: 'pending',
      dueDate: today,
      dueTime: '19:45',
      createdAt: isoAtLocalDate(today, 7, 45),
    },
    {
      id: generateId(),
      title: 'Rebalance quarterly index fund allocation',
      description: 'Check target equity/bond drift and schedule monthly SIP transfer.',
      categoryId: 'cat-finance',
      priority: 'high',
      status: 'pending',
      dueDate: dPlus1,
      dueTime: '10:00',
      createdAt: isoAtLocalDate(today, 9, 0),
    },
    {
      id: generateId(),
      title: 'Read 2 chapters of Designing Data-Intensive Apps',
      description: 'Take structured summary notes on replication logs and conflict resolution.',
      categoryId: 'cat-learning',
      priority: 'low',
      status: 'pending',
      dueDate: dPlus1,
      createdAt: isoAtLocalDate(today, 8, 45),
    },
    {
      id: generateId(),
      title: 'Schedule annual dental checkup & cleaning',
      description: 'Call clinic front desk for morning availability next Tuesday.',
      categoryId: 'cat-health',
      priority: 'low',
      status: 'pending',
      dueDate: dPlus2,
      dueTime: '11:30',
      createdAt: isoAtLocalDate(today, 9, 10),
    },
    {
      id: generateId(),
      title: 'Plan weekend hike & book cabin stay',
      description: 'Confirm trail weather forecast and pack hydration pack.',
      categoryId: 'cat-personal',
      priority: 'medium',
      status: 'pending',
      dueDate: dPlus4,
      createdAt: isoAtLocalDate(dMinus1, 13, 0),
    },
    {
      id: generateId(),
      title: 'Conduct retrospective & archive sprint artifacts',
      description: 'Capture wins, action items, and velocity metrics for team wiki.',
      categoryId: 'cat-work',
      priority: 'medium',
      status: 'pending',
      dueDate: dPlus6,
      dueTime: '15:00',
      createdAt: isoAtLocalDate(today, 9, 20),
    },
  ];
}

function isValidPriority(val: unknown): val is Priority {
  return val === 'high' || val === 'medium' || val === 'low';
}

function isValidColor(val: unknown): val is CategoryColor {
  return typeof val === 'string' && (CATEGORY_COLOR_OPTIONS as string[]).includes(val);
}

function isValidView(val: unknown): val is AppView {
  return val === 'overview' || val === 'tasks' || val === 'calendar' || val === 'analytics';
}

export function sanitizeCategories(raw: unknown): Category[] {
  if (!Array.isArray(raw)) return [...DEFAULT_CATEGORIES];
  const seen = new Set<string>();
  const valid: Category[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const id = typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : '';
    const name = typeof obj.name === 'string' && obj.name.trim() ? obj.name.trim().slice(0, 32) : '';
    if (!id || !name || seen.has(id)) continue;
    seen.add(id);
    valid.push({
      id,
      name,
      color: isValidColor(obj.color) ? obj.color : 'indigo',
    });
  }

  return valid.length > 0 ? valid : [...DEFAULT_CATEGORIES];
}

export function sanitizeTasks(
  raw: unknown,
  validCategoryIds: Set<string>,
  fallbackCategoryId: string
): Task[] {
  if (!Array.isArray(raw)) return [];
  const today = getTodayLocalDate();
  const seen = new Set<string>();
  const valid: Task[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const title = typeof obj.title === 'string' ? obj.title.trim() : '';
    if (!title) continue;

    const id = typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : generateId();
    if (seen.has(id)) continue;
    seen.add(id);

    const status = obj.status === 'completed' ? 'completed' : 'pending';
    const dueDate =
      typeof obj.dueDate === 'string' && isValidYYYYMMDD(obj.dueDate) ? obj.dueDate : today;
    const dueTime =
      typeof obj.dueTime === 'string' && /^\d{2}:\d{2}$/.test(obj.dueTime) ? obj.dueTime : undefined;
    const categoryId =
      typeof obj.categoryId === 'string' && validCategoryIds.has(obj.categoryId)
        ? obj.categoryId
        : fallbackCategoryId;

    const createdAt =
      typeof obj.createdAt === 'string' && !Number.isNaN(Date.parse(obj.createdAt))
        ? obj.createdAt
        : new Date().toISOString();

    const completedAt =
      status === 'completed'
        ? typeof obj.completedAt === 'string' && !Number.isNaN(Date.parse(obj.completedAt))
          ? obj.completedAt
          : createdAt
        : undefined;

    valid.push({
      id,
      title: title.slice(0, 160),
      description: typeof obj.description === 'string' ? obj.description.slice(0, 2000) : '',
      categoryId,
      priority: isValidPriority(obj.priority) ? obj.priority : 'medium',
      status,
      dueDate,
      dueTime,
      createdAt,
      completedAt,
    });
  }

  return valid;
}

export function sanitizePreferences(raw: unknown): UserPreferences {
  const defaults = getDefaultPreferences();
  if (!raw || typeof raw !== 'object') return defaults;
  const obj = raw as Record<string, unknown>;
  return {
    theme: obj.theme === 'dark' ? 'dark' : obj.theme === 'light' ? 'light' : defaults.theme,
    defaultView: isValidView(obj.defaultView) ? obj.defaultView : defaults.defaultView,
  };
}

export function loadStore(): TaskoraStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const initial: TaskoraStore = {
        version: 1,
        categories: [...DEFAULT_CATEGORIES],
        tasks: createSampleTasks(),
        preferences: getDefaultPreferences(),
      };
      saveStore(initial);
      return initial;
    }

    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const categories = sanitizeCategories(parsed?.categories);
    const categoryIdSet = new Set(categories.map((c) => c.id));
    const tasks = sanitizeTasks(parsed?.tasks, categoryIdSet, categories[0].id);
    const preferences = sanitizePreferences(parsed?.preferences);

    return {
      version: 1,
      categories,
      tasks,
      preferences,
    };
  } catch {
    return {
      version: 1,
      categories: [...DEFAULT_CATEGORIES],
      tasks: [],
      preferences: getDefaultPreferences(),
    };
  }
}

export function saveStore(store: TaskoraStore): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function exportStoreToJSON(store: TaskoraStore): string {
  return JSON.stringify(
    {
      app: 'TASKORA',
      exportedAt: new Date().toISOString(),
      version: 1,
      categories: store.categories,
      tasks: store.tasks,
      preferences: store.preferences,
    },
    null,
    2
  );
}

export function parseImportedBackup(
  jsonText: string,
  existingCategories: Category[]
): { tasks: Task[]; categories: Category[] } {
  const parsed = JSON.parse(jsonText) as Record<string, unknown>;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid JSON backup structure.');
  }
  if (!Array.isArray(parsed.tasks)) {
    throw new Error('Backup file must contain a "tasks" array.');
  }

  const importedCats = Array.isArray(parsed.categories)
    ? sanitizeCategories(parsed.categories)
    : [...existingCategories];
  const validCatIds = new Set(importedCats.map((c) => c.id));
  const tasks = sanitizeTasks(parsed.tasks, validCatIds, importedCats[0].id);

  return { tasks, categories: importedCats };
}
