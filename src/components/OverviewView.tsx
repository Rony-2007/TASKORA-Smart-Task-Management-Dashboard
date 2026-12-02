import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Flame,
  ListChecks,
  Plus,
  RotateCw,
  Search,
} from 'lucide-react';
import { Category, Task } from '../types/taskora';
import { computeCategoryStats, computeSummaryMetrics } from '../utils/analytics';
import {
  formatHeaderDate,
  getCurrentWeekDates,
  getLocalDateFromISO,
  getTimeGreeting,
  getTodayLocalDate,
  isOverdueTask,
} from '../utils/date';
import { CATEGORY_COLOR_TOKENS } from '../utils/storage';
import { TaskRow } from './TaskRow';

interface OverviewViewProps {
  tasks: Task[];
  categories: Category[];
  onNewTask: (defaultDate?: string) => void;
  onToggleStatus: (taskId: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onRescheduleTaskToday: (taskId: string) => void;
  onRescheduleAllOverdue: () => void;
  onQuickSearch: () => void;
  onNavigateOverdue: () => void;
  onNavigateAllTasks: () => void;
  onNavigateCalendar: () => void;
  onLoadSamples: () => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  tasks,
  categories,
  onNewTask,
  onToggleStatus,
  onEditTask,
  onDeleteTask,
  onRescheduleTaskToday,
  onRescheduleAllOverdue,
  onQuickSearch,
  onNavigateOverdue,
  onNavigateAllTasks,
  onNavigateCalendar,
  onLoadSamples,
}) => {
  const todayStr = getTodayLocalDate();
  const metrics = computeSummaryMetrics(tasks, todayStr);
  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const categoryStats = computeCategoryStats(tasks, categories, todayStr);

  const overdueQueue = tasks
    .filter((t) => isOverdueTask(t, todayStr))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const todayQueue = tasks
    .filter((t) => t.dueDate === todayStr)
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === 'pending' ? -1 : 1;
      const pOrder = { high: 0, medium: 1, low: 2 };
      return pOrder[a.priority] - pOrder[b.priority];
    });

  const upcomingPreview = tasks
    .filter((t) => t.status === 'pending' && t.dueDate > todayStr)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 4);

  const weekDates = getCurrentWeekDates(todayStr);
  const weekDays = weekDates.map((dStr) => {
    const [y, m, d] = dStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const dayLetter = dt.toLocaleDateString(undefined, { weekday: 'short' });
    const dayNum = dt.getDate();
    const completedOnDay = tasks.filter((t) => {
      if (t.status !== 'completed') return false;
      const doneDate = t.completedAt ? getLocalDateFromISO(t.completedAt) : t.dueDate;
      return doneDate === dStr;
    }).length;
    const dueOnDay = tasks.filter((t) => t.dueDate === dStr).length;
    return { dStr, dayLetter, dayNum, completedOnDay, dueOnDay, isToday: dStr === todayStr };
  });

  const todayPending = todayQueue.filter((t) => t.status === 'pending').length;

  return (
    <div className="space-y-6">
      {/* Dynamic Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
            {formatHeaderDate()}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl text-balance dark:text-white">
            {getTimeGreeting()}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {tasks.length === 0
              ? 'Your workspace is ready — add your first task to start organizing your day.'
              : todayPending > 0
              ? `You have ${todayPending} pending ${todayPending === 1 ? 'task' : 'tasks'} scheduled for today${
                  metrics.overdue > 0 ? ` and ${metrics.overdue} overdue requiring attention.` : '.'
                }`
              : `All tasks scheduled for today are wrapped up${
                  metrics.overdue > 0 ? ` and ${metrics.overdue} overdue requiring attention.` : '.'
                }`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onQuickSearch}
            className="inline-flex whitespace-nowrap shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Search className="h-4 w-4 text-slate-400" />
            <span>Search tasks...</span>
            <kbd className="hidden rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-500 sm:inline dark:bg-slate-800 dark:text-slate-400">
              /
            </kbd>
          </button>
          <button
            type="button"
            onClick={() => onNewTask(todayStr)}
            className="inline-flex whitespace-nowrap shrink-0 items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
          >
            <Plus className="h-4 w-4" />
            New Task
          </button>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Total Tasks */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Total Tasks
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
              <ListChecks className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-mono text-3xl font-bold text-slate-900 tabular-nums dark:text-white">
            {metrics.total}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono font-semibold text-slate-700 tabular-nums dark:text-slate-300">
              {metrics.allPending}
            </span>{' '}
            active &middot;{' '}
            <span className="font-mono font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
              {metrics.completed}
            </span>{' '}
            done
          </p>
        </div>

        {/* Completed */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Completed
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums dark:text-white">
              {metrics.completed}
            </p>
            <span className="font-mono text-xs font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
              {metrics.completionRate}%
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${metrics.completionRate}%` }}
            />
          </div>
        </div>

        {/* Pending (Today & Upcoming) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Pending
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
              <CalendarClock className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-mono text-3xl font-bold text-slate-900 tabular-nums dark:text-white">
            {metrics.pendingScheduled}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Scheduled for today &amp; upcoming
          </p>
        </div>

        {/* Overdue */}
        <div
          className={`rounded-2xl border p-5 transition-colors ${
            metrics.overdue > 0
              ? 'border-rose-200 bg-rose-50/60 dark:border-rose-500/35 dark:bg-rose-950/20'
              : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-semibold ${
                metrics.overdue > 0
                  ? 'text-rose-700 dark:text-rose-300'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Overdue
            </span>
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                metrics.overdue > 0
                  ? 'bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300'
                  : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
              }`}
            >
              <AlertCircle className="h-4 w-4" />
            </div>
          </div>

          <p
            className={`mt-3 font-mono text-3xl font-bold tabular-nums ${
              metrics.overdue > 0
                ? 'text-rose-700 dark:text-rose-300'
                : 'text-slate-900 dark:text-white'
            }`}
          >
            {metrics.overdue}
          </p>

          {metrics.overdue > 0 ? (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onRescheduleAllOverdue}
                className="inline-flex whitespace-nowrap shrink-0 items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-rose-700"
              >
                <RotateCw className="h-3 w-3" />
                Reschedule to Today
              </button>
              <button
                type="button"
                onClick={onNavigateOverdue}
                className="text-xs font-semibold text-rose-700 hover:underline dark:text-rose-300"
              >
                View all
              </button>
            </div>
          ) : (
            <p className="mt-1.5 text-xs text-emerald-600 dark:text-emerald-400">
              {tasks.length === 0 ? 'No overdue tasks' : 'All caught up — zero overdue'}
            </p>
          )}
        </div>
      </div>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Left 2 Cols: Overdue & Today's Focus Queue */}
        <div className="space-y-6 xl:col-span-2">
          {overdueQueue.length > 0 && (
            <section className="rounded-2xl border border-rose-200/80 bg-white p-5 dark:border-rose-500/30 dark:bg-slate-900">
              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Overdue Queue
                  </h2>
                  <span className="font-mono text-xs font-semibold text-rose-600 tabular-nums dark:text-rose-400">
                    {overdueQueue.length}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onRescheduleAllOverdue}
                  className="inline-flex whitespace-nowrap shrink-0 items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-rose-500/25"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  Reschedule Overdue to Today
                </button>
              </div>
              <div className="space-y-2.5">
                {overdueQueue.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    category={categoryMap.get(task.categoryId)}
                    onToggleStatus={onToggleStatus}
                    onEdit={onEditTask}
                    onDelete={onDeleteTask}
                    onRescheduleToday={onRescheduleTaskToday}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Today's Focus */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Today&apos;s Focus
                </h2>
                <span className="font-mono text-xs font-semibold text-indigo-600 tabular-nums dark:text-indigo-400">
                  {todayQueue.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNewTask(todayStr)}
                className="inline-flex whitespace-nowrap shrink-0 items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
              >
                <Plus className="h-3.5 w-3.5" />
                Add for Today
              </button>
            </div>

            {todayQueue.length > 0 ? (
              <div className="space-y-2.5">
                {todayQueue.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    category={categoryMap.get(task.categoryId)}
                    onToggleStatus={onToggleStatus}
                    onEdit={onEditTask}
                    onDelete={onDeleteTask}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center dark:border-slate-800">
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  {tasks.length === 0
                    ? 'Start your day with a clear plan'
                    : 'No tasks scheduled for today'}
                </p>
                <p className="mx-auto mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
                  {tasks.length === 0
                    ? 'Create your first task to track deadlines, progress rings, and daily momentum.'
                    : 'Add a focused priority for today or review upcoming tasks.'}
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onNewTask(todayStr)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {tasks.length === 0 ? 'Create First Task' : 'Schedule Task for Today'}
                  </button>
                  {tasks.length === 0 && (
                    <button
                      type="button"
                      onClick={onLoadSamples}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      Load Sample Tasks
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Upcoming Preview */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3.5 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Coming Up Next
              </h2>
              <button
                type="button"
                onClick={onNavigateAllTasks}
                className="inline-flex whitespace-nowrap shrink-0 items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
              >
                View all tasks <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            {upcomingPreview.length > 0 ? (
              <div className="space-y-2.5">
                {upcomingPreview.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    compact
                    category={categoryMap.get(task.categoryId)}
                    onToggleStatus={onToggleStatus}
                    onEdit={onEditTask}
                    onDelete={onDeleteTask}
                  />
                ))}
              </div>
            ) : (
              <p className="py-4 text-center text-xs text-slate-500 dark:text-slate-400">
                No upcoming pending tasks scheduled yet.
              </p>
            )}
          </section>
        </div>

        {/* Right Col: Mini Weekly Strip & Category Workload */}
        <div className="space-y-6">
          {/* Weekly Momentum */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  This Week&apos;s Momentum
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Daily completions across the current week
                </p>
              </div>
              <div className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400">
                <Flame className="h-3.5 w-3.5" />
                <span className="font-mono tabular-nums">{metrics.streak}d</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-7 gap-1.5">
              {weekDays.map((day) => {
                const active = day.completedOnDay > 0;
                return (
                  <button
                    key={day.dStr}
                    type="button"
                    onClick={onNavigateCalendar}
                    title={`${day.dayLetter} ${day.dayNum}: ${day.completedOnDay} completed, ${day.dueOnDay} scheduled`}
                    className={`flex flex-col items-center rounded-xl border py-2.5 transition-colors ${
                      day.isToday
                        ? 'border-indigo-500 bg-indigo-50/70 dark:border-indigo-400 dark:bg-indigo-500/15'
                        : 'border-slate-100 bg-slate-50/70 hover:border-slate-200 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-slate-700'
                    }`}
                  >
                    <span className="text-[10px] font-semibold text-slate-400">
                      {day.dayLetter.slice(0, 2)}
                    </span>
                    <span
                      className={`mt-1 font-mono text-xs font-bold tabular-nums ${
                        day.isToday
                          ? 'text-indigo-700 dark:text-indigo-300'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {day.dayNum}
                    </span>
                    <span
                      className={`mt-1.5 flex h-5 min-w-5 items-center justify-center rounded-full px-1 font-mono text-[10px] font-bold tabular-nums ${
                        active
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-200/80 text-slate-500 dark:bg-slate-800 dark:text-slate-500'
                      }`}
                    >
                      {day.completedOnDay}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Completed this week</span>
              <span className="font-mono font-bold text-slate-900 tabular-nums dark:text-white">
                {metrics.completedThisWeek} tasks
              </span>
            </div>
          </section>

          {/* Category Workload */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Category Workload
              </h2>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                {categories.length} active
              </span>
            </div>

            <div className="mt-4 space-y-3.5">
              {categoryStats.map((stat) => {
                const token = CATEGORY_COLOR_TOKENS[stat.category.color];
                return (
                  <div key={stat.category.id}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
                        <span className={`h-2 w-2 rounded-full ${token.dot}`} />
                        {stat.category.name}
                      </span>
                      <span className="font-mono text-slate-500 tabular-nums dark:text-slate-400">
                        {stat.completed}/{stat.total} ({stat.completionRate}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${token.bar}`}
                        style={{ width: `${stat.completionRate}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
