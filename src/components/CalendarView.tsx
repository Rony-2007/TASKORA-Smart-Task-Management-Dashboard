import React, { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Category, Task } from '../types/taskora';
import {
  formatDisplayDate,
  getMonthGridDates,
  getTodayLocalDate,
  isOverdueTask,
  parseLocalDate,
} from '../utils/date';
import { TaskRow } from './TaskRow';

interface CalendarViewProps {
  tasks: Task[];
  categories: Category[];
  onNewTask: (defaultDate: string) => void;
  onToggleStatus: (taskId: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onRescheduleTaskToday: (taskId: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const CalendarView: React.FC<CalendarViewProps> = ({
  tasks,
  categories,
  onNewTask,
  onToggleStatus,
  onEditTask,
  onDeleteTask,
  onRescheduleTaskToday,
}) => {
  const todayStr = getTodayLocalDate();
  const todayDate = parseLocalDate(todayStr);

  const [cursorYear, setCursorYear] = useState(todayDate.getFullYear());
  const [cursorMonth, setCursorMonth] = useState(todayDate.getMonth());
  const [selectedDate, setSelectedDate] = useState(todayStr);

  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const task of tasks) {
      const arr = map.get(task.dueDate) ?? [];
      arr.push(task);
      map.set(task.dueDate, arr);
    }
    return map;
  }, [tasks]);

  const gridCells = useMemo(
    () => getMonthGridDates(cursorYear, cursorMonth),
    [cursorYear, cursorMonth]
  );

  const monthTitle = new Date(cursorYear, cursorMonth, 1).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });

  const goPrevMonth = () => {
    if (cursorMonth === 0) {
      setCursorYear((y) => y - 1);
      setCursorMonth(11);
    } else {
      setCursorMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (cursorMonth === 11) {
      setCursorYear((y) => y + 1);
      setCursorMonth(0);
    } else {
      setCursorMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    const d = parseLocalDate(todayStr);
    setCursorYear(d.getFullYear());
    setCursorMonth(d.getMonth());
    setSelectedDate(todayStr);
  };

  const selectedDayTasks = (tasksByDate.get(selectedDate) ?? []).slice().sort((a, b) => {
    if (a.status !== b.status) return a.status === 'pending' ? -1 : 1;
    return (a.dueTime ?? '23:59').localeCompare(b.dueTime ?? '23:59');
  });
  const selectedCompleted = selectedDayTasks.filter((t) => t.status === 'completed').length;
  const selectedRate =
    selectedDayTasks.length === 0
      ? 0
      : Math.round((selectedCompleted / selectedDayTasks.length) * 100);

  const radius = 9;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 text-balance dark:text-white">
            Productivity Calendar
          </h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Track daily completion rings and inspect any date&apos;s scheduled agenda.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={goPrevMonth}
              className="rounded-lg p-1.5 text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goToday}
              className="whitespace-nowrap px-3 py-1 text-xs font-semibold text-slate-700 hover:text-indigo-600 dark:text-slate-200 dark:hover:text-indigo-400"
            >
              Today
            </button>
            <button
              type="button"
              onClick={goNextMonth}
              className="rounded-lg p-1.5 text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <span className="min-w-[140px] text-right font-mono text-sm font-bold text-slate-900 dark:text-white">
            {monthTitle}
          </span>
        </div>
      </div>

      {/* Calendar + Agenda Split */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Monthly Grid */}
        <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 xl:col-span-8 dark:border-slate-800 dark:bg-slate-900">
          {/* Legend */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-slate-500 dark:text-slate-400">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                100% Complete
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                In Progress
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                Has Overdue
              </span>
            </div>
            <span>Click any day to inspect agenda</span>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1 pb-1.5 text-center sm:gap-2">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="py-1 text-[11px] font-bold text-slate-400 dark:text-slate-500"
              >
                {day}
              </div>
            ))}
          </div>

          {/* 42 Day Cells */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {gridCells.map((cell) => {
              const dayTasks = tasksByDate.get(cell.dateStr) ?? [];
              const total = dayTasks.length;
              const completed = dayTasks.filter((t) => t.status === 'completed').length;
              const hasOverdue = dayTasks.some((t) => isOverdueTask(t, todayStr));
              const allDone = total > 0 && completed === total;
              const ratio = total === 0 ? 0 : completed / total;
              const dashOffset = circumference * (1 - ratio);

              const isToday = cell.dateStr === todayStr;
              const isSelected = cell.dateStr === selectedDate;

              const strokeColor = allDone
                ? 'stroke-emerald-500'
                : hasOverdue
                ? 'stroke-rose-500'
                : 'stroke-indigo-500';

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => setSelectedDate(cell.dateStr)}
                  className={`group relative flex min-h-[68px] flex-col justify-between rounded-xl border p-1.5 text-left transition-colors sm:min-h-[88px] sm:p-2 ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-50/60 ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-500/15'
                      : hasOverdue && cell.inCurrentMonth
                      ? 'border-rose-200/80 bg-rose-50/30 hover:border-rose-300 dark:border-rose-500/25 dark:bg-rose-950/15'
                      : cell.inCurrentMonth
                      ? 'border-slate-200/80 bg-white hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
                      : 'border-transparent bg-slate-50/60 opacity-45 hover:opacity-80 dark:bg-slate-950/40'
                  }`}
                >
                  {/* Top Row: Day Number + SVG Circular Progress Ring */}
                  <div className="flex w-full items-start justify-between gap-1">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-lg font-mono text-xs font-bold tabular-nums ${
                        isToday
                          ? 'bg-indigo-600 text-white'
                          : isSelected
                          ? 'text-indigo-700 dark:text-indigo-300'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {cell.dayNumber}
                    </span>

                    {total > 0 && (
                      <div
                        className="relative flex h-6 w-6 shrink-0 items-center justify-center"
                        title={`${completed} of ${total} completed`}
                      >
                        <svg className="h-6 w-6 -rotate-90" viewBox="0 0 24 24">
                          <circle
                            cx="12"
                            cy="12"
                            r={radius}
                            fill="none"
                            strokeWidth="2.5"
                            className="stroke-slate-200 dark:stroke-slate-700"
                          />
                          <circle
                            cx="12"
                            cy="12"
                            r={radius}
                            fill="none"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeDasharray={circumference}
                            strokeDashoffset={dashOffset}
                            className={`${strokeColor} transition-all duration-300`}
                          />
                        </svg>
                      </div>
                    )}
                  </div>

                  {/* Bottom Row: Ratio + Task Previews */}
                  {total > 0 && (
                    <div className="mt-1 w-full space-y-1">
                      <div className="flex items-center justify-between">
                        <span
                          className={`font-mono text-[10px] font-bold tabular-nums ${
                            allDone
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : hasOverdue
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-indigo-600 dark:text-indigo-400'
                          }`}
                        >
                          {completed}/{total}
                        </span>
                      </div>
                      <div className="hidden space-y-0.5 md:block">
                        {dayTasks.slice(0, 2).map((t) => (
                          <div
                            key={t.id}
                            className={`truncate rounded px-1 py-0.5 text-[10px] font-medium ${
                              t.status === 'completed'
                                ? 'bg-emerald-50 text-emerald-700 line-through dark:bg-emerald-500/15 dark:text-emerald-300'
                                : isOverdueTask(t, todayStr)
                                ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                            }`}
                          >
                            {t.title}
                          </div>
                        ))}
                        {total > 2 && (
                          <span className="block px-1 text-[10px] font-semibold text-slate-400">
                            +{total - 2} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Day Agenda Inspector Panel */}
        <aside className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 xl:col-span-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                <CalendarDays className="h-3.5 w-3.5" />
                <span>{selectedDate === todayStr ? 'Today' : 'Selected Date'}</span>
              </div>
              <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                {formatDisplayDate(selectedDate, {
                  weekday: 'short',
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNewTask(selectedDate)}
              className="inline-flex whitespace-nowrap shrink-0 items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Task
            </button>
          </div>

          {/* Day Progress Bar */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-400">
                Daily Progress
              </span>
              <span className="font-mono font-bold text-slate-900 tabular-nums dark:text-white">
                {selectedCompleted}/{selectedDayTasks.length} ({selectedRate}%)
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  selectedRate === 100 && selectedDayTasks.length > 0
                    ? 'bg-emerald-500'
                    : 'bg-indigo-500'
                }`}
                style={{ width: `${selectedRate}%` }}
              />
            </div>
          </div>

          {/* Tasks for Selected Day */}
          <div className="mt-4 flex-1 space-y-2.5 overflow-y-auto pr-0.5">
            {selectedDayTasks.length > 0 ? (
              selectedDayTasks.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  compact
                  category={categoryMap.get(task.categoryId)}
                  onToggleStatus={onToggleStatus}
                  onEdit={onEditTask}
                  onDelete={onDeleteTask}
                  onRescheduleToday={
                    isOverdueTask(task, todayStr) ? onRescheduleTaskToday : undefined
                  }
                />
              ))
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center dark:border-slate-800">
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Nothing scheduled
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  No tasks are due on this date.
                </p>
                <button
                  type="button"
                  onClick={() => onNewTask(selectedDate)}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Task for {formatDisplayDate(selectedDate, { month: 'short', day: 'numeric' })}
                </button>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
