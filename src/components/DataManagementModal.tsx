import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Database, Download, RefreshCw, Trash2, Upload, X } from 'lucide-react';
import { Category, Task, TaskoraStore } from '../types/taskora';
import { exportStoreToJSON, parseImportedBackup } from '../utils/storage';
import { ConfirmDialog } from './ConfirmDialog';

interface DataManagementModalProps {
  open: boolean;
  store: TaskoraStore;
  onClose: () => void;
  onImportData: (tasks: Task[], categories: Category[], mode: 'replace' | 'merge') => void;
  onClearCompleted: () => void;
  onRestoreSamples: () => void;
  onWipeAll: () => void;
}

type ConfirmActionType = 'clearCompleted' | 'restoreSamples' | 'wipeAll' | null;

export const DataManagementModal: React.FC<DataManagementModalProps> = ({
  open,
  store,
  onClose,
  onImportData,
  onClearCompleted,
  onRestoreSamples,
  onWipeAll,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [importFeedback, setImportFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(
    null
  );
  const [confirmAction, setConfirmAction] = useState<ConfirmActionType>(null);

  useEffect(() => {
    if (!open) return;
    setImportFeedback(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !confirmAction) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, confirmAction]);

  if (!open) return null;

  const completedCount = store.tasks.filter((t) => t.status === 'completed').length;

  const handleExport = () => {
    const json = exportStoreToJSON(store);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `taskora-backup-${dateStamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setImportFeedback({ type: 'ok', msg: 'Backup JSON downloaded.' });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const { tasks, categories } = parseImportedBackup(text, store.categories);
      onImportData(tasks, categories, importMode);
      setImportFeedback({
        type: 'ok',
        msg: `Successfully ${importMode === 'merge' ? 'merged' : 'restored'} ${tasks.length} tasks.`,
      });
    } catch (err) {
      setImportFeedback({
        type: 'err',
        msg: err instanceof Error ? err.message : 'Unable to parse backup file.',
      });
    }
  };

  const confirmConfig = {
    clearCompleted: {
      title: 'Clear completed tasks?',
      description: `This will permanently remove ${completedCount} completed ${
        completedCount === 1 ? 'task' : 'tasks'
      }. Pending tasks will remain untouched.`,
      confirmLabel: 'Clear Completed',
      tone: 'danger' as const,
      action: () => {
        onClearCompleted();
        setConfirmAction(null);
      },
    },
    restoreSamples: {
      title: 'Restore sample workspace?',
      description:
        'This replaces your current tasks and categories with TASKORA’s default sample dataset.',
      confirmLabel: 'Restore Samples',
      tone: 'primary' as const,
      action: () => {
        onRestoreSamples();
        setConfirmAction(null);
      },
    },
    wipeAll: {
      title: 'Delete all tasks?',
      description:
        'This permanently deletes every task in local storage. Custom categories and theme preferences will be kept.',
      confirmLabel: 'Delete All Tasks',
      tone: 'danger' as const,
      action: () => {
        onWipeAll();
        setConfirmAction(null);
      },
    },
  };

  const activeConfirm = confirmAction ? confirmConfig[confirmAction] : null;

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-labelledby="data-modal-title"
        onClick={onClose}
      >
        <div
          className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6 dark:border-slate-800 dark:bg-slate-900"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                <Database className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2
                  id="data-modal-title"
                  className="text-lg font-bold text-slate-900 dark:text-slate-100"
                >
                  Data &amp; Portability
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Browser-local storage (<code className="font-mono">taskora_data_v1</code>)
                </p>
              </div>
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

          <div className="mt-5 space-y-5">
            {/* Backup & Restore */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                JSON Backup &amp; Import
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Export your tasks and categories as a portable JSON file, or import an existing
                backup.
              </p>

              <div className="mt-3 flex items-center gap-2">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Import mode:
                </span>
                {(['merge', 'replace'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setImportMode(mode)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                      importMode === mode
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                        : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleExport}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <Download className="h-4 w-4 text-indigo-500" />
                  Export JSON
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
                >
                  <Upload className="h-4 w-4" />
                  Import JSON
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>

              {importFeedback && (
                <p
                  className={`mt-3 flex items-center gap-1.5 text-xs font-medium ${
                    importFeedback.type === 'ok'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  {importFeedback.msg}
                </p>
              )}
            </div>

            {/* Maintenance Controls */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Workspace Maintenance
              </h3>

              <button
                type="button"
                disabled={completedCount === 0}
                onClick={() => setConfirmAction('clearCompleted')}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-left transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/70"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    Clear Completed Tasks
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Remove {completedCount} finished {completedCount === 1 ? 'task' : 'tasks'}
                  </p>
                </div>
                <Trash2 className="h-4 w-4 text-slate-400" />
              </button>

              <button
                type="button"
                onClick={() => setConfirmAction('restoreSamples')}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/70"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    Restore Sample Data
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Reset workspace with realistic sample tasks
                  </p>
                </div>
                <RefreshCw className="h-4 w-4 text-indigo-500" />
              </button>

              <button
                type="button"
                disabled={store.tasks.length === 0}
                onClick={() => setConfirmAction('wipeAll')}
                className="flex w-full items-center justify-between rounded-xl border border-rose-200/80 bg-rose-50/50 px-4 py-3 text-left transition-colors hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-500/30 dark:bg-rose-950/20 dark:hover:bg-rose-950/40"
              >
                <div>
                  <p className="text-sm font-semibold text-rose-700 dark:text-rose-300">
                    Clear All Tasks
                  </p>
                  <p className="text-xs text-rose-600/80 dark:text-rose-400/80">
                    Wipe all {store.tasks.length} stored tasks permanently
                  </p>
                </div>
                <Trash2 className="h-4 w-4 text-rose-500" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {activeConfirm && (
        <ConfirmDialog
          open={true}
          title={activeConfirm.title}
          description={activeConfirm.description}
          confirmLabel={activeConfirm.confirmLabel}
          tone={activeConfirm.tone}
          onConfirm={activeConfirm.action}
          onCancel={() => setConfirmAction(null)}
        />
      )}
    </>
  );
};
