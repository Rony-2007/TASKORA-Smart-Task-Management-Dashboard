import React from 'react';
import {
  BarChart3,
  CalendarDays,
  CheckSquare,
  Database,
  LayoutDashboard,
  ListTodo,
  Moon,
  Plus,
  Settings2,
  Sun,
} from 'lucide-react';
import { AppView, Category, Task, ThemeMode } from '../types/taskora';
import { CATEGORY_COLOR_TOKENS } from '../utils/storage';

interface SidebarProps {
  activeView: AppView;
  activeCategoryFilterId: string | null;
  categories: Category[];
  tasks: Task[];
  theme: ThemeMode;
  onSelectView: (view: AppView) => void;
  onSelectCategory: (categoryId: string) => void;
  onNewTask: () => void;
  onToggleTheme: () => void;
  onOpenCategories: () => void;
  onOpenData: () => void;
}

const NAV_ITEMS: Array<{
  id: AppView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'tasks', label: 'All Tasks', icon: ListTodo },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  activeCategoryFilterId,
  categories,
  tasks,
  theme,
  onSelectView,
  onSelectCategory,
  onNewTask,
  onToggleTheme,
  onOpenCategories,
  onOpenData,
}) => {
  const pendingCount = tasks.filter((t) => t.status === 'pending').length;

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[240px] flex-col border-r border-slate-200 bg-white lg:flex dark:border-slate-800 dark:bg-[#0F172A]">
      {/* Brand Mark */}
      <div className="flex items-center gap-2.5 px-5 pt-5 pb-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white">
          <CheckSquare className="h-4.5 w-4.5" />
        </div>
        <span className="text-base font-extrabold tracking-tight text-slate-900 whitespace-nowrap dark:text-white">
          TASKORA
        </span>
      </div>

      {/* Primary CTA */}
      <div className="px-4 pb-4">
        <button
          type="button"
          onClick={onNewTask}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
        >
          <Plus className="h-4 w-4" />
          <span className="whitespace-nowrap">New Task</span>
          <kbd className="ml-auto rounded bg-indigo-500/60 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-indigo-50">
            N
          </kbd>
        </button>
      </div>

      {/* Primary Navigation */}
      <nav className="space-y-1 px-3" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            activeView === item.id && !(item.id === 'tasks' && activeCategoryFilterId);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-200'
              }`}
            >
              <span className="flex items-center gap-2.5 whitespace-nowrap">
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </span>
              {item.id === 'tasks' && pendingCount > 0 && (
                <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums dark:text-slate-400">
                  {pendingCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Categories List */}
      <div className="mt-6 flex min-h-0 flex-1 flex-col px-3">
        <div className="flex items-center justify-between px-2 pb-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Categories
          </span>
          <button
            type="button"
            onClick={onOpenCategories}
            className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            title="Manage categories"
            aria-label="Manage categories"
          >
            <Settings2 className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex-1 space-y-0.5 overflow-y-auto pr-1">
          {categories.map((cat) => {
            const token = CATEGORY_COLOR_TOKENS[cat.color];
            const catPending = tasks.filter(
              (t) => t.categoryId === cat.id && t.status === 'pending'
            ).length;
            const isSelected = activeView === 'tasks' && activeCategoryFilterId === cat.id;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  isSelected
                    ? 'bg-indigo-50 font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                    : 'font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-200'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className={`h-2 w-2 shrink-0 rounded-full ${token.dot}`} />
                  <span className="truncate">{cat.name}</span>
                </span>
                <span className="font-mono text-xs text-slate-400 tabular-nums dark:text-slate-500">
                  {catPending}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer Controls */}
      <div className="border-t border-slate-200 p-3 dark:border-slate-800">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenData}
            className="flex flex-1 items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <Database className="h-3.5 w-3.5 shrink-0" />
            <span className="whitespace-nowrap">Data &amp; Backup</span>
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className="rounded-xl border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </aside>
  );
};
