import { useCallback, useEffect, useState } from 'react';
import { AllTasksView } from './components/AllTasksView';
import { AnalyticsView } from './components/AnalyticsView';
import { CalendarView } from './components/CalendarView';
import { CategoryManagerModal } from './components/CategoryManagerModal';
import { DataManagementModal } from './components/DataManagementModal';
import { MobileNav } from './components/MobileNav';
import { OverviewView } from './components/OverviewView';
import { Sidebar } from './components/Sidebar';
import { TaskModal } from './components/TaskModal';
import { ToastContainer } from './components/Toast';
import {
  AppView,
  Category,
  CategoryColor,
  Priority,
  Task,
  TaskFilterState,
  TaskoraStore,
  ToastMessage,
} from './types/taskora';
import { getTodayLocalDate, isOverdueTask } from './utils/date';
import {
  createSampleTasks,
  DEFAULT_CATEGORIES,
  generateId,
  loadStore,
  saveStore,
} from './utils/storage';

const INITIAL_FILTERS: TaskFilterState = {
  search: '',
  status: 'all',
  datePreset: 'all',
  customDate: '',
  categoryIds: [],
  priority: 'all',
  sortBy: 'dueDate',
};

export default function App() {
  const [store, setStore] = useState<TaskoraStore>(() => loadStore());
  const [activeView, setActiveView] = useState<AppView>(() => store.preferences.defaultView);
  const [filters, setFilters] = useState<TaskFilterState>(INITIAL_FILTERS);
  const [focusSearchTrigger, setFocusSearchTrigger] = useState(0);

  // Modals
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultModalDueDate, setDefaultModalDueDate] = useState<string | undefined>(undefined);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [dataModalOpen, setDataModalOpen] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist store to localStorage
  useEffect(() => {
    saveStore(store);
  }, [store]);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (store.preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [store.preferences.theme]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id' | 'createdAt'>, durationMs = 3500) => {
      const id = generateId();
      const entry: ToastMessage = { ...toast, id, createdAt: Date.now() };
      setToasts((prev) => [...prev.slice(-3), entry]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, durationMs);
    },
    []
  );

  const openNewTaskModal = useCallback((defaultDate?: string) => {
    setEditingTask(null);
    setDefaultModalDueDate(defaultDate);
    setTaskModalOpen(true);
  }, []);

  const openEditTaskModal = useCallback((task: Task) => {
    setEditingTask(task);
    setDefaultModalDueDate(undefined);
    setTaskModalOpen(true);
  }, []);

  // Global Keyboard Shortcuts: 'N' to create task, '/' to focus search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;
      if (taskModalOpen || categoryModalOpen || dataModalOpen) return;

      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        openNewTaskModal();
      } else if (e.key === '/') {
        e.preventDefault();
        setActiveView('tasks');
        setFocusSearchTrigger((c) => c + 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [taskModalOpen, categoryModalOpen, dataModalOpen, openNewTaskModal]);

  const handleSaveTask = (payload: {
    title: string;
    description: string;
    categoryId: string;
    priority: Priority;
    dueDate: string;
    dueTime?: string;
  }) => {
    if (editingTask) {
      setStore((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === editingTask.id
            ? {
                ...t,
                title: payload.title,
                description: payload.description,
                categoryId: payload.categoryId,
                priority: payload.priority,
                dueDate: payload.dueDate,
                dueTime: payload.dueTime,
              }
            : t
        ),
      }));
      pushToast({
        title: 'Task updated',
        description: payload.title,
        variant: 'success',
      });
    } else {
      const newTask: Task = {
        id: generateId(),
        title: payload.title,
        description: payload.description,
        categoryId: payload.categoryId,
        priority: payload.priority,
        status: 'pending',
        dueDate: payload.dueDate,
        dueTime: payload.dueTime,
        createdAt: new Date().toISOString(),
      };
      setStore((prev) => ({
        ...prev,
        tasks: [newTask, ...prev.tasks],
      }));
      pushToast({
        title: 'Task created',
        description: payload.title,
        variant: 'success',
      });
    }
  };

  const handleToggleStatus = (taskId: string) => {
    setStore((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => {
        if (t.id !== taskId) return t;
        const nextStatus = t.status === 'completed' ? 'pending' : 'completed';
        return {
          ...t,
          status: nextStatus,
          completedAt: nextStatus === 'completed' ? new Date().toISOString() : undefined,
        };
      }),
    }));
  };

  const handleDeleteTask = (task: Task) => {
    setStore((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== task.id),
    }));
    pushToast(
      {
        title: 'Task deleted',
        description: task.title,
        variant: 'undo',
        undoTask: task,
      },
      5000
    );
  };

  const handleUndoDelete = (task: Task, toastId: string) => {
    setStore((prev) => {
      if (prev.tasks.some((t) => t.id === task.id)) return prev;
      return {
        ...prev,
        tasks: [task, ...prev.tasks],
      };
    });
    dismissToast(toastId);
    pushToast({
      title: 'Task restored',
      description: task.title,
      variant: 'success',
    });
  };

  const handleRescheduleTaskToday = (taskId: string) => {
    const todayStr = getTodayLocalDate();
    setStore((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, dueDate: todayStr } : t)),
    }));
    pushToast({
      title: 'Rescheduled to Today',
      variant: 'info',
    });
  };

  const handleRescheduleAllOverdue = () => {
    const todayStr = getTodayLocalDate();
    let count = 0;
    setStore((prev) => {
      const nextTasks = prev.tasks.map((t) => {
        if (isOverdueTask(t, todayStr)) {
          count++;
          return { ...t, dueDate: todayStr };
        }
        return t;
      });
      return { ...prev, tasks: nextTasks };
    });
    pushToast({
      title: 'Overdue tasks rescheduled',
      description: `Moved ${count > 0 ? count : 'all'} overdue tasks to Today.`,
      variant: 'success',
    });
  };

  const handleCreateCategory = (name: string, color: CategoryColor): Category => {
    const newCat: Category = {
      id: `cat-${generateId().slice(0, 8)}`,
      name,
      color,
    };
    setStore((prev) => ({
      ...prev,
      categories: [...prev.categories, newCat],
    }));
    pushToast({
      title: `Category "${name}" added`,
      variant: 'success',
    });
    return newCat;
  };

  const handleDeleteCategory = (categoryId: string, reassignToId: string) => {
    setStore((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== categoryId),
      tasks: prev.tasks.map((t) =>
        t.categoryId === categoryId ? { ...t, categoryId: reassignToId } : t
      ),
    }));
    setFilters((prev) => ({
      ...prev,
      categoryIds: prev.categoryIds.filter((id) => id !== categoryId),
    }));
    pushToast({
      title: 'Category removed',
      description: 'Existing tasks were reassigned cleanly.',
      variant: 'info',
    });
  };

  const handleToggleTheme = () => {
    setStore((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        theme: prev.preferences.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  };

  const handleSelectView = (view: AppView) => {
    setActiveView(view);
    setStore((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, defaultView: view },
    }));
    if (view === 'tasks') {
      setFilters((prev) => ({ ...prev, categoryIds: [] }));
    }
  };

  const handleSelectSidebarCategory = (categoryId: string) => {
    setActiveView('tasks');
    setFilters({
      ...INITIAL_FILTERS,
      categoryIds: [categoryId],
    });
  };

  const handleImportData = (
    importedTasks: Task[],
    importedCategories: Category[],
    mode: 'replace' | 'merge'
  ) => {
    setStore((prev) => {
      if (mode === 'replace') {
        return {
          ...prev,
          categories: importedCategories,
          tasks: importedTasks,
        };
      }
      const catMap = new Map(prev.categories.map((c) => [c.id, c]));
      for (const c of importedCategories) {
        if (!catMap.has(c.id)) catMap.set(c.id, c);
      }
      const taskMap = new Map(prev.tasks.map((t) => [t.id, t]));
      for (const t of importedTasks) {
        taskMap.set(t.id, t);
      }
      return {
        ...prev,
        categories: Array.from(catMap.values()),
        tasks: Array.from(taskMap.values()),
      };
    });
    pushToast({
      title: 'Backup imported',
      description: `${importedTasks.length} tasks processed (${mode}).`,
      variant: 'success',
    });
  };

  const handleClearCompleted = () => {
    setStore((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.status !== 'completed'),
    }));
    pushToast({ title: 'Completed tasks cleared', variant: 'info' });
  };

  const handleRestoreSamples = () => {
    setStore((prev) => ({
      ...prev,
      categories: [...DEFAULT_CATEGORIES],
      tasks: createSampleTasks(),
    }));
    setFilters(INITIAL_FILTERS);
    pushToast({ title: 'Sample workspace restored', variant: 'success' });
  };

  const handleWipeAll = () => {
    setStore((prev) => ({
      ...prev,
      tasks: [],
    }));
    pushToast({ title: 'All tasks cleared', variant: 'info' });
  };

  const activeSidebarCategoryId =
    activeView === 'tasks' && filters.categoryIds.length === 1 ? filters.categoryIds[0] : null;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] transition-colors dark:bg-[#0B1120] dark:text-slate-100">
      {/* Desktop Fixed Left Sidebar */}
      <Sidebar
        activeView={activeView}
        activeCategoryFilterId={activeSidebarCategoryId}
        categories={store.categories}
        tasks={store.tasks}
        theme={store.preferences.theme}
        onSelectView={handleSelectView}
        onSelectCategory={handleSelectSidebarCategory}
        onNewTask={() => openNewTaskModal()}
        onToggleTheme={handleToggleTheme}
        onOpenCategories={() => setCategoryModalOpen(true)}
        onOpenData={() => setDataModalOpen(true)}
      />

      {/* Mobile / Tablet Navigation */}
      <MobileNav
        activeView={activeView}
        categories={store.categories}
        tasks={store.tasks}
        theme={store.preferences.theme}
        onSelectView={handleSelectView}
        onSelectCategory={handleSelectSidebarCategory}
        onNewTask={() => openNewTaskModal()}
        onToggleTheme={handleToggleTheme}
        onOpenCategories={() => setCategoryModalOpen(true)}
        onOpenData={() => setDataModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="min-h-screen pb-24 lg:pl-[240px] lg:pb-12">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {activeView === 'overview' && (
            <OverviewView
              tasks={store.tasks}
              categories={store.categories}
              onNewTask={openNewTaskModal}
              onToggleStatus={handleToggleStatus}
              onEditTask={openEditTaskModal}
              onDeleteTask={handleDeleteTask}
              onRescheduleTaskToday={handleRescheduleTaskToday}
              onRescheduleAllOverdue={handleRescheduleAllOverdue}
              onQuickSearch={() => {
                setActiveView('tasks');
                setFocusSearchTrigger((c) => c + 1);
              }}
              onNavigateOverdue={() => {
                setActiveView('tasks');
                setFilters({ ...INITIAL_FILTERS, status: 'overdue' });
              }}
              onNavigateAllTasks={() => handleSelectView('tasks')}
              onNavigateCalendar={() => handleSelectView('calendar')}
              onLoadSamples={handleRestoreSamples}
            />
          )}

          {activeView === 'tasks' && (
            <AllTasksView
              tasks={store.tasks}
              categories={store.categories}
              filters={filters}
              focusSearchTrigger={focusSearchTrigger}
              onChangeFilters={setFilters}
              onResetFilters={() => setFilters(INITIAL_FILTERS)}
              onNewTask={() => openNewTaskModal()}
              onToggleStatus={handleToggleStatus}
              onEditTask={openEditTaskModal}
              onDeleteTask={handleDeleteTask}
              onRescheduleTaskToday={handleRescheduleTaskToday}
            />
          )}

          {activeView === 'calendar' && (
            <CalendarView
              tasks={store.tasks}
              categories={store.categories}
              onNewTask={(date) => openNewTaskModal(date)}
              onToggleStatus={handleToggleStatus}
              onEditTask={openEditTaskModal}
              onDeleteTask={handleDeleteTask}
              onRescheduleTaskToday={handleRescheduleTaskToday}
            />
          )}

          {activeView === 'analytics' && (
            <AnalyticsView tasks={store.tasks} categories={store.categories} />
          )}
        </div>
      </main>

      {/* Modals */}
      <TaskModal
        open={taskModalOpen}
        editingTask={editingTask}
        defaultDueDate={defaultModalDueDate}
        categories={store.categories}
        onClose={() => setTaskModalOpen(false)}
        onSave={handleSaveTask}
        onCreateCategory={handleCreateCategory}
      />

      <CategoryManagerModal
        open={categoryModalOpen}
        categories={store.categories}
        tasks={store.tasks}
        onClose={() => setCategoryModalOpen(false)}
        onCreateCategory={handleCreateCategory}
        onDeleteCategory={handleDeleteCategory}
      />

      <DataManagementModal
        open={dataModalOpen}
        store={store}
        onClose={() => setDataModalOpen(false)}
        onImportData={handleImportData}
        onClearCompleted={handleClearCompleted}
        onRestoreSamples={handleRestoreSamples}
        onWipeAll={handleWipeAll}
      />

      {/* Undo & Feedback Toasts */}
      <ToastContainer
        toasts={toasts}
        onDismiss={dismissToast}
        onUndoDelete={handleUndoDelete}
      />
    </div>
  );
}
