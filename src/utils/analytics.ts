import { Category, Priority, Task } from '../types/taskora';
import {
  addDaysToLocalDate,
  getCurrentWeekDates,
  getLastNDays,
  getLocalDateFromISO,
  getTodayLocalDate,
  isOverdueTask,
} from './date';

export interface DailyActivityPoint {
  dateStr: string;
  label: string;
  shortDay: string;
  completedCount: number;
  pendingScheduledCount: number;
  overdueScheduledCount: number;
  totalScheduledCount: number;
}

export interface CategoryStat {
  category: Category;
  total: number;
  completed: number;
  pending: number;
  overdue: number;
  completionRate: number;
}

export interface PriorityStat {
  priority: Priority;
  label: string;
  total: number;
  completed: number;
  pending: number;
  overdue: number;
}

export function computeSummaryMetrics(tasks: Task[], todayStr: string = getTodayLocalDate()) {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === 'completed').length;
  const overdueTasks = tasks.filter((t) => isOverdueTask(t, todayStr));
  const overdue = overdueTasks.length;
  const pendingScheduled = tasks.filter((t) => t.status === 'pending' && t.dueDate >= todayStr).length;
  const allPending = tasks.filter((t) => t.status === 'pending').length;
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

  const completedDateSet = new Set<string>();
  for (const t of tasks) {
    if (t.status === 'completed') {
      completedDateSet.add(t.completedAt ? getLocalDateFromISO(t.completedAt) : t.dueDate);
    }
  }

  let streak = 0;
  let cursor = completedDateSet.has(todayStr) ? todayStr : addDaysToLocalDate(todayStr, -1);
  while (completedDateSet.has(cursor)) {
    streak++;
    cursor = addDaysToLocalDate(cursor, -1);
  }

  const completedList = tasks.filter((t) => t.status === 'completed');
  let onTimeCount = 0;
  for (const t of completedList) {
    const doneDate = t.completedAt ? getLocalDateFromISO(t.completedAt) : t.dueDate;
    if (doneDate <= t.dueDate) {
      onTimeCount++;
    }
  }
  const onTimeRate =
    completedList.length === 0 ? 100 : Math.round((onTimeCount / completedList.length) * 100);

  const weekDates = new Set(getCurrentWeekDates(todayStr));
  const completedThisWeek = completedList.filter((t) => {
    const doneDate = t.completedAt ? getLocalDateFromISO(t.completedAt) : t.dueDate;
    return weekDates.has(doneDate);
  }).length;

  return {
    total,
    completed,
    overdue,
    overdueTasks,
    pendingScheduled,
    allPending,
    completionRate,
    streak,
    onTimeRate,
    completedThisWeek,
  };
}

export function computeDailyActivity(
  tasks: Task[],
  daysCount: 7 | 14,
  todayStr: string = getTodayLocalDate()
): DailyActivityPoint[] {
  const days = getLastNDays(daysCount, todayStr);

  return days.map((dateStr) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    const localDt = new Date(y, m - 1, d);
    const shortDay = localDt.toLocaleDateString(undefined, { weekday: 'short' });
    const label = localDt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

    const scheduledForDay = tasks.filter((t) => t.dueDate === dateStr);
    const completedOnDay = tasks.filter((t) => {
      if (t.status !== 'completed') return false;
      const doneDate = t.completedAt ? getLocalDateFromISO(t.completedAt) : t.dueDate;
      return doneDate === dateStr;
    }).length;

    const pendingScheduledCount = scheduledForDay.filter(
      (t) => t.status === 'pending' && t.dueDate >= todayStr
    ).length;
    const overdueScheduledCount = scheduledForDay.filter((t) => isOverdueTask(t, todayStr)).length;

    return {
      dateStr,
      label,
      shortDay,
      completedCount: completedOnDay,
      pendingScheduledCount,
      overdueScheduledCount,
      totalScheduledCount: scheduledForDay.length,
    };
  });
}

export function computeCategoryStats(
  tasks: Task[],
  categories: Category[],
  todayStr: string = getTodayLocalDate()
): CategoryStat[] {
  return categories
    .map((category) => {
      const catTasks = tasks.filter((t) => t.categoryId === category.id);
      const total = catTasks.length;
      const completed = catTasks.filter((t) => t.status === 'completed').length;
      const overdue = catTasks.filter((t) => isOverdueTask(t, todayStr)).length;
      const pending = total - completed;
      const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);
      return { category, total, completed, pending, overdue, completionRate };
    })
    .sort((a, b) => b.total - a.total);
}

export function computePriorityStats(
  tasks: Task[],
  todayStr: string = getTodayLocalDate()
): PriorityStat[] {
  const order: Array<{ priority: Priority; label: string }> = [
    { priority: 'high', label: 'High Priority' },
    { priority: 'medium', label: 'Medium Priority' },
    { priority: 'low', label: 'Low Priority' },
  ];

  return order.map(({ priority, label }) => {
    const group = tasks.filter((t) => t.priority === priority);
    const completed = group.filter((t) => t.status === 'completed').length;
    const overdue = group.filter((t) => isOverdueTask(t, todayStr)).length;
    const pending = group.filter((t) => t.status === 'pending').length;
    return {
      priority,
      label,
      total: group.length,
      completed,
      pending,
      overdue,
    };
  });
}
