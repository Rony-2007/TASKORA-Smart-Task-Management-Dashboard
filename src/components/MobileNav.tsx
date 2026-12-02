import React, { useState } from 'react';
import {
  BarChart3,
  CalendarDays,
  CheckSquare,
  Database,
  LayoutDashboard,
  ListTodo,
  Menu,
  Moon,
  Plus,
  Settings2,
  Sun,
  X,
} from 'lucide-react';
import { AppView, Category, Task, ThemeMode } from '../types/taskora';
import { CATEGORY_COLOR_TOKENS } from '../utils/storage';

interface MobileNavProps {
  activeView: AppView;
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

export const MobileNav: React.FC<MobileNavProps> = ({
  activeView,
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
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems: Array<{
    id: AppView;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'tasks', label: 'Tasks', icon: ListTodo },
    { id: 'calendar', label: 'Calendar', icon: CalendarDays },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  ];

  return (
    <>
      {/* Sticky Top Header (Mobile & Tablet) */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-2.5 backdrop-blur-md lg:hidden dark:border-slate-800 dark:bg-slate-900/95">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <CheckSquare className="h-4 w-4" />
            </div>
            <span className="text-sm font-extrabold tracking-tight text-slate-900 whitespace-nowrap dark:text-white">
              TASKORA
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 dark:border-slate-700 dark:text-slate-300"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={onNewTask}
            className="inline-flex whitespace-nowrap shrink-0 items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Plus className="h-3.5 w-3.5" />
            New Task
          </button>
        </div>
      </header>

      {/* Slide-over Drawer for Categories & Data */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-slate-950/50 backdrop-blur-xs lg:hidden"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="flex h-full w-72 flex-col border-r border-slate-200 bg-white p-4 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
                  <CheckSquare className="h-4 w-4" />
                </div>
                <span className="font-extrabold text-slate-900 dark:text-white">TASKORA</span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex items-center justify-between px-1">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Categories
              </span>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenCategories();
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400"
              >
                <Settings2 className="h-3.5 w-3.5" />
                Manage
              </button>
            </div>

            <div className="mt-2 flex-1 space-y-1 overflow-y-auto">
              {categories.map((cat) => {
                const token = CATEGORY_COLOR_TOKENS[cat.color];
                const pending = tasks.filter(
                  (t) => t.categoryId === cat.id && t.status === 'pending'
                ).length;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      onSelectCategory(cat.id);
                      setDrawerOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <span className="flex items-center gap-2.5">
                      <span className={`h-2.5 w-2.5 rounded-full ${token.dot}`} />
                      {cat.name}
                    </span>
                    <span className="font-mono text-xs text-slate-400 tabular-nums">{pending}</span>
                  </button>
                );
              })}
            </div>

            <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenData();
                }}
                className="flex w-full items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Database className="h-4 w-4 text-indigo-500" />
                Data &amp; Backup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Tab Bar (Mobile & Tablet) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-slate-200 bg-white/95 px-2 py-1 backdrop-blur-md lg:hidden dark:border-slate-800 dark:bg-slate-900/95"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                active
                  ? 'text-indigo-600 dark:text-indigo-400'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
