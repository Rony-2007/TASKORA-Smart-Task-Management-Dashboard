import React, { useEffect, useRef } from 'react';
import { ArrowUpDown, Calendar, Filter, Plus, RotateCcw, Search, X } from 'lucide-react';
import {
  Category,
  DateFilterPreset,
  PriorityFilter,
  SortOption,
  StatusFilter,
  Task,
  TaskFilterState,
} from '../types/taskora';
import { addDaysToLocalDate, getTodayLocalDate, isOverdueTask } from '../utils/date';
import { CATEGORY_COLOR_TOKENS } from '../utils/storage';
import { TaskRow } from './TaskRow';

interface AllTasksViewProps {
  tasks: Task[];
  categories: Category[];
  filters: TaskFilterState;
  focusSearchTrigger: number;
  onChangeFilters: (next: TaskFilterState) => void;
  onResetFilters: () => void;
  onNewTask: () => void;
  onToggleStatus: (taskId: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onRescheduleTaskToday: (taskId: string) => void;
}

const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };

export const AllTasksView: React.FC<AllTasksViewProps> = ({
  tasks,
  categories,
  filters,
  focusSearchTrigger,
  onChangeFilters,
  onResetFilters,
  onNewTask,
  onToggleStatus,
  onEditTask,
  onDeleteTask,
  onRescheduleTaskToday,
}) => {
  const searchRef = useRef<HTMLInputElement>(null);
  const todayStr = getTodayLocalDate();
  const next7Str = addDaysToLocalDate(todayStr, 7);
  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  useEffect(() => {
    if (focusSearchTrigger > 0) {
      searchRef.current?.focus();
    }
  }, [focusSearchTrigger]);

  const matchesNonStatusFilters = (task: Task): boolean => {
    if (filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      const hay = `${task.title} ${task.description}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    if (filters.categoryIds.length > 0 && !filters.categoryIds.includes(task.categoryId)) {
      return false;
    }

    if (filters.priority !== 'all' && task.priority !== filters.priority) {
      return false;
    }

    switch (filters.datePreset) {
      case 'today':
        if (task.dueDate !== todayStr) return false;
        break;
      case 'next7':
        if (task.dueDate < todayStr || task.dueDate > next7Str) return false;
        break;
      case 'overdue':
        if (!isOverdueTask(task, todayStr)) return false;
        break;
      case 'past':
        if (task.dueDate >= todayStr) return false;
        break;
      case 'custom':
        if (filters.customDate && task.dueDate !== filters.customDate) return false;
        break;
    }

    return true;
  };

  const baseFiltered = tasks.filter(matchesNonStatusFilters);

  const statusCounts: Record<StatusFilter, number> = {
    all: baseFiltered.length,
    pending: baseFiltered.filter((t) => t.status === 'pending').length,
    completed: baseFiltered.filter((t) => t.status === 'completed').length,
    overdue: baseFiltered.filter((t) => isOverdueTask(t, todayStr)).length,
  };

  const visibleTasks = baseFiltered
    .filter((task) => {
      if (filters.status === 'pending') return task.status === 'pending';
      if (filters.status === 'completed') return task.status === 'completed';
      if (filters.status === 'overdue') return isOverdueTask(task, todayStr);
      return true;
    })
    .sort((a, b) => {
      switch (filters.sortBy) {
        case 'dueDate': {
          const d = a.dueDate.localeCompare(b.dueDate);
          if (d !== 0) return d;
          return (a.dueTime ?? '23:59').localeCompare(b.dueTime ?? '23:59');
        }
        case 'priority': {
          const p = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
          if (p !== 0) return p;
          return a.dueDate.localeCompare(b.dueDate);
        }
        case 'createdAt':
          return b.createdAt.localeCompare(a.createdAt);
        case 'title':
          return a.title.localeCompare(b.title);
      }
    });

  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.status !== 'all' ||
    filters.datePreset !== 'all' ||
    filters.categoryIds.length > 0 ||
    filters.priority !== 'all';

  const toggleCategoryChip = (catId: string) => {
    const exists = filters.categoryIds.includes(catId);
    const next = exists
      ? filters.categoryIds.filter((id) => id !== catId)
      : [...filters.categoryIds, catId];
    onChangeFilters({ ...filters, categoryIds: next });
  };

  return (
    <div className="space-y-5">
      {/* Page Title */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 text-balance dark:text-white">
            All Tasks
          </h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Search, filter, sort, and manage every task across your workspace.
          </p>
        </div>
        <button
          type="button"
          onClick={onNewTask}
          className="inline-flex whitespace-nowrap shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          New Task
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        {/* Search + Sort Row */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              ref={searchRef}
              type="text"
              value={filters.search}
              onChange={(e) => onChangeFilters({ ...filters, search: e.target.value })}
              placeholder="Search by title or notes..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-9 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:bg-slate-950"
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => onChangeFilters({ ...filters, search: '' })}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Date Preset */}
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              <select
                aria-label="Date filter"
                value={filters.datePreset}
                onChange={(e) =>
                  onChangeFilters({
                    ...filters,
                    datePreset: e.target.value as DateFilterPreset,
                    customDate:
                      e.target.value === 'custom' && !filters.customDate
                        ? todayStr
                        : filters.customDate,
                  })
                }
                className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none dark:text-slate-200"
              >
                <option value="all" className="dark:bg-slate-900">
                  All Dates
                </option>
                <option value="today" className="dark:bg-slate-900">
                  Today
                </option>
                <option value="next7" className="dark:bg-slate-900">
                  Next 7 Days
                </option>
                <option value="overdue" className="dark:bg-slate-900">
                  Overdue
                </option>
                <option value="past" className="dark:bg-slate-900">
                  Past Dates
                </option>
                <option value="custom" className="dark:bg-slate-900">
                  Custom Date
                </option>
              </select>
            </div>

            {filters.datePreset === 'custom' && (
              <input
                type="date"
                aria-label="Custom filter date"
                value={filters.customDate}
                onChange={(e) => onChangeFilters({ ...filters, customDate: e.target.value })}
                className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-800 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            )}

            {/* Priority Filter */}
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950">
              <Filter className="h-3.5 w-3.5 text-slate-400" />
              <select
                aria-label="Priority filter"
                value={filters.priority}
                onChange={(e) =>
                  onChangeFilters({ ...filters, priority: e.target.value as PriorityFilter })
                }
                className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none dark:text-slate-200"
              >
                <option value="all" className="dark:bg-slate-900">
                  All Priorities
                </option>
                <option value="high" className="dark:bg-slate-900">
                  High Priority
                </option>
                <option value="medium" className="dark:bg-slate-900">
                  Medium Priority
                </option>
                <option value="low" className="dark:bg-slate-900">
                  Low Priority
                </option>
              </select>
            </div>

            {/* Sort Selector */}
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950">
              <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
              <select
                aria-label="Sort tasks"
                value={filters.sortBy}
                onChange={(e) =>
                  onChangeFilters({ ...filters, sortBy: e.target.value as SortOption })
                }
                className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none dark:text-slate-200"
              >
                <option value="dueDate" className="dark:bg-slate-900">
                  Due Date (Earliest)
                </option>
                <option value="priority" className="dark:bg-slate-900">
                  Priority (High &rarr; Low)
                </option>
                <option value="createdAt" className="dark:bg-slate-900">
                  Recently Created
                </option>
                <option value="title" className="dark:bg-slate-900">
                  Alphabetical
                </option>
              </select>
            </div>
          </div>
        </div>

        {/* Status Tabs + Category Multi-Select Filter Buttons */}
        <div className="flex flex-col gap-3 border-t border-slate-100 pt-3.5 lg:flex-row lg:items-center lg:justify-between dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'pending', label: 'Pending' },
                { id: 'completed', label: 'Completed' },
                { id: 'overdue', label: 'Overdue' },
              ] as Array<{ id: StatusFilter; label: string }>
            ).map((tab) => {
              const active = filters.status === tab.id;
              const isOverdueTab = tab.id === 'overdue';
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onChangeFilters({ ...filters, status: tab.id })}
                  className={`inline-flex whitespace-nowrap shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? isOverdueTab
                        ? 'bg-rose-600 text-white'
                        : 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {tab.label}
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      active ? 'text-white/90' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {statusCounts[tab.id]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onChangeFilters({ ...filters, categoryIds: [] })}
              className={`whitespace-nowrap shrink-0 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                filters.categoryIds.length === 0
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => {
              const active = filters.categoryIds.includes(cat.id);
              const token = CATEGORY_COLOR_TOKENS[cat.color];
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCategoryChip(cat.id)}
                  className={`inline-flex whitespace-nowrap shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? `${token.activeChip} ring-1 ${token.ring}`
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${token.dot}`} />
                  {cat.name}
                </button>
              );
            })}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="ml-1 inline-flex whitespace-nowrap shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-500/10"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between px-1 text-xs text-slate-500 dark:text-slate-400">
        <span>
          Showing{' '}
          <strong className="font-mono text-slate-800 tabular-nums dark:text-slate-200">
            {visibleTasks.length}
          </strong>{' '}
          {visibleTasks.length === 1 ? 'task' : 'tasks'}
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Task List or Empty State */}
      {visibleTasks.length > 0 ? (
        <div className="space-y-2.5">
          {visibleTasks.map((task) => (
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
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-base font-bold text-slate-800 dark:text-slate-200">
            No matching tasks found
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500 dark:text-slate-400">
            {hasActiveFilters
              ? 'Try adjusting or clearing your active filters, or create a new task right away.'
              : 'Your task list is currently empty. Create your first task to start tracking progress.'}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Filters
              </button>
            )}
            <button
              type="button"
              onClick={onNewTask}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Create Task
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
