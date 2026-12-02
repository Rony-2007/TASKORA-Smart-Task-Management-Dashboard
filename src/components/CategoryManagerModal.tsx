import React, { useEffect, useState } from 'react';
import { FolderPlus, Trash2, X } from 'lucide-react';
import { Category, CategoryColor, Task } from '../types/taskora';
import { CATEGORY_COLOR_OPTIONS, CATEGORY_COLOR_TOKENS } from '../utils/storage';

interface CategoryManagerModalProps {
  open: boolean;
  categories: Category[];
  tasks: Task[];
  onClose: () => void;
  onCreateCategory: (name: string, color: CategoryColor) => Category;
  onDeleteCategory: (categoryId: string, reassignToId: string) => void;
}

export const CategoryManagerModal: React.FC<CategoryManagerModalProps> = ({
  open,
  categories,
  tasks,
  onClose,
  onCreateCategory,
  onDeleteCategory,
}) => {
  const [name, setName] = useState('');
  const [color, setColor] = useState<CategoryColor>('indigo');
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [reassignId, setReassignId] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setDeletingId(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Category name is required.');
      return;
    }
    if (categories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      setError('A category with this name already exists.');
      return;
    }
    onCreateCategory(trimmed, color);
    setName('');
    setError('');
  };

  const startDelete = (catId: string) => {
    const others = categories.filter((c) => c.id !== catId);
    if (others.length === 0) return;
    const count = tasks.filter((t) => t.categoryId === catId).length;
    if (count === 0) {
      onDeleteCategory(catId, others[0].id);
      return;
    }
    setDeletingId(catId);
    setReassignId(others[0].id);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cat-mgr-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6 dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2 id="cat-mgr-title" className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Manage Categories
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Create custom categories or reorganize existing ones.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleAdd} className="mt-4 space-y-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="New category name..."
              maxLength={32}
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <button
              type="submit"
              className="inline-flex whitespace-nowrap shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <FolderPlus className="h-4 w-4" />
              Add
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Palette:</span>
            {CATEGORY_COLOR_OPTIONS.map((c) => {
              const token = CATEGORY_COLOR_TOKENS[c];
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  aria-label={`Select ${token.label}`}
                  className={`h-5 w-5 rounded-full ${token.dot} transition-transform ${
                    color === c
                      ? 'scale-110 ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                />
              );
            })}
          </div>
          {error && <p className="text-xs font-medium text-rose-500">{error}</p>}
        </form>

        <div className="mt-5 max-h-64 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
          {categories.map((cat) => {
            const token = CATEGORY_COLOR_TOKENS[cat.color];
            const count = tasks.filter((t) => t.categoryId === cat.id).length;
            const isDeletingThis = deletingId === cat.id;

            return (
              <div key={cat.id} className="p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className={`h-2.5 w-2.5 rounded-full ${token.dot}`} />
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {cat.name}
                    </span>
                    <span className="font-mono text-xs text-slate-400 tabular-nums dark:text-slate-500">
                      ({count})
                    </span>
                  </div>

                  {categories.length > 1 && !isDeletingThis && (
                    <button
                      type="button"
                      onClick={() => startDelete(cat.id)}
                      className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                      aria-label={`Delete ${cat.name}`}
                      title="Delete category"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {isDeletingThis && (
                  <div className="mt-3 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Reassign {count} {count === 1 ? 'task' : 'tasks'} to:
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <select
                        value={reassignId}
                        onChange={(e) => setReassignId(e.target.value)}
                        className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      >
                        {categories
                          .filter((c) => c.id !== cat.id)
                          .map((other) => (
                            <option key={other.id} value={other.id}>
                              {other.name}
                            </option>
                          ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteCategory(cat.id, reassignId);
                          setDeletingId(null);
                        }}
                        className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingId(null)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
