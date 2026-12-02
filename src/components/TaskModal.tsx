import React, { useEffect, useRef, useState } from 'react';
import { Calendar, Clock, Plus, X } from 'lucide-react';
import { Category, CategoryColor, Priority, Task } from '../types/taskora';
import { addDaysToLocalDate, getTodayLocalDate, isValidYYYYMMDD } from '../utils/date';
import { CATEGORY_COLOR_OPTIONS, CATEGORY_COLOR_TOKENS } from '../utils/storage';

interface TaskModalProps {
  open: boolean;
  editingTask: Task | null;
  defaultDueDate?: string;
  categories: Category[];
  onClose: () => void;
  onSave: (payload: {
    title: string;
    description: string;
    categoryId: string;
    priority: Priority;
    dueDate: string;
    dueTime?: string;
  }) => void;
  onCreateCategory: (name: string, color: CategoryColor) => Category;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  open,
  editingTask,
  defaultDueDate,
  categories,
  onClose,
  onSave,
  onCreateCategory,
}) => {
  const titleInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState(getTodayLocalDate());
  const [dueTime, setDueTime] = useState('');
  const [titleError, setTitleError] = useState('');
  const [dateError, setDateError] = useState('');

  const [addingCat, setAddingCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState<CategoryColor>('indigo');
  const [catError, setCatError] = useState('');

  useEffect(() => {
    if (!open) return;
    const today = getTodayLocalDate();
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setCategoryId(editingTask.categoryId);
      setPriority(editingTask.priority);
      setDueDate(editingTask.dueDate);
      setDueTime(editingTask.dueTime ?? '');
    } else {
      setTitle('');
      setDescription('');
      setCategoryId(categories[0]?.id ?? '');
      setPriority('medium');
      setDueDate(defaultDueDate && isValidYYYYMMDD(defaultDueDate) ? defaultDueDate : today);
      setDueTime('');
    }
    setTitleError('');
    setDateError('');
    setAddingCat(false);
    setNewCatName('');
    setCatError('');

    const t = setTimeout(() => titleInputRef.current?.focus(), 40);
    return () => clearTimeout(t);
  }, [open, editingTask, defaultDueDate, categories]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const today = getTodayLocalDate();
  const tomorrow = addDaysToLocalDate(today, 1);
  const nextWeek = addDaysToLocalDate(today, 7);

  const handleCreateInlineCategory = () => {
    const trimmed = newCatName.trim();
    if (!trimmed) {
      setCatError('Enter a category name.');
      return;
    }
    if (categories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      setCatError('Category already exists.');
      return;
    }
    const created = onCreateCategory(trimmed, newCatColor);
    setCategoryId(created.id);
    setNewCatName('');
    setCatError('');
    setAddingCat(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let hasError = false;

    if (!title.trim()) {
      setTitleError('Task title is required.');
      hasError = true;
    }
    if (!isValidYYYYMMDD(dueDate)) {
      setDateError('Please choose a valid due date.');
      hasError = true;
    }
    if (hasError) return;

    onSave({
      title: title.trim(),
      description: description.trim(),
      categoryId: categoryId || categories[0]?.id || '',
      priority,
      dueDate,
      dueTime: dueTime.trim() ? dueTime.trim() : undefined,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:rounded-2xl sm:p-6 dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2
              id="task-modal-title"
              className="text-lg font-bold text-slate-900 dark:text-slate-100"
            >
              {editingTask ? 'Edit Task' : 'Create New Task'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {editingTask
                ? 'Update task details, schedule, or priority.'
                : 'Schedule a task to track on your dashboard and calendar.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Title */}
          <div>
            <label
              htmlFor="task-title-input"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Task Title <span className="text-rose-500">*</span>
            </label>
            <input
              ref={titleInputRef}
              id="task-title-input"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (titleError) setTitleError('');
              }}
              placeholder="e.g. Finalize sprint metrics presentation"
              maxLength={160}
              className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 dark:bg-slate-950 dark:text-slate-100 ${
                titleError
                  ? 'border-rose-400 focus:ring-rose-500/30'
                  : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-slate-700'
              }`}
            />
            {titleError && <p className="mt-1 text-xs font-medium text-rose-500">{titleError}</p>}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="task-desc-input"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Notes / Description
            </label>
            <textarea
              id="task-desc-input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Optional checklist, context, or acceptance criteria..."
              maxLength={2000}
              className="mt-1.5 w-full resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          {/* Due Date + Optional Time */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="task-date-input"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                <Calendar className="h-3.5 w-3.5 text-indigo-500" />
                Due Date <span className="text-rose-500">*</span>
              </label>
              <input
                id="task-date-input"
                type="date"
                value={dueDate}
                onChange={(e) => {
                  setDueDate(e.target.value);
                  if (dateError) setDateError('');
                }}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              {dateError && <p className="mt-1 text-xs font-medium text-rose-500">{dateError}</p>}
            </div>

            <div>
              <label
                htmlFor="task-time-input"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                Time (Optional)
              </label>
              <input
                id="task-time-input"
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          {/* Quick Date Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">Quick schedule:</span>
            {[
              { label: 'Today', value: today },
              { label: 'Tomorrow', value: tomorrow },
              { label: 'Next Week', value: nextWeek },
            ].map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => {
                  setDueDate(chip.value);
                  setDateError('');
                }}
                className={`whitespace-nowrap shrink-0 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  dueDate === chip.value
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Priority Selector */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Priority
            </span>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {(
                [
                  {
                    value: 'high',
                    label: 'High',
                    active:
                      'border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
                  },
                  {
                    value: 'medium',
                    label: 'Medium',
                    active:
                      'border-amber-500 bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
                  },
                  {
                    value: 'low',
                    label: 'Low',
                    active:
                      'border-slate-500 bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
                  },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPriority(opt.value)}
                  className={`whitespace-nowrap shrink-0 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    priority === opt.value
                      ? opt.active
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400 dark:hover:bg-slate-800'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Category Selector + Inline Add */}
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="task-category-select"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Category
              </label>
              <button
                type="button"
                onClick={() => setAddingCat((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
              >
                <Plus className="h-3.5 w-3.5" />
                {addingCat ? 'Cancel' : 'Add Category'}
              </button>
            </div>

            {!addingCat ? (
              <select
                id="task-category-select"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            ) : (
              <div className="mt-2 rounded-xl border border-indigo-200 bg-indigo-50/40 p-3 dark:border-indigo-500/30 dark:bg-indigo-950/20">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCatName}
                    onChange={(e) => {
                      setNewCatName(e.target.value);
                      if (catError) setCatError('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleCreateInlineCategory();
                      }
                    }}
                    placeholder="New category name..."
                    maxLength={32}
                    className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={handleCreateInlineCategory}
                    className="whitespace-nowrap shrink-0 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    Create
                  </button>
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Color:
                  </span>
                  {CATEGORY_COLOR_OPTIONS.map((color) => {
                    const token = CATEGORY_COLOR_TOKENS[color];
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setNewCatColor(color)}
                        aria-label={`Select ${token.label}`}
                        className={`h-5 w-5 rounded-full ${token.dot} transition-transform ${
                          newCatColor === color
                            ? 'scale-110 ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900'
                            : 'opacity-70 hover:opacity-100'
                        }`}
                      />
                    );
                  })}
                </div>
                {catError && <p className="mt-1.5 text-xs font-medium text-rose-500">{catError}</p>}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="whitespace-nowrap shrink-0 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="whitespace-nowrap shrink-0 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
            >
              {editingTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
