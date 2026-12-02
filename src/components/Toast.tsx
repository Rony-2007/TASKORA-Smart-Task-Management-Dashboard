import React from 'react';
import { AlertCircle, CheckCircle2, Info, RotateCcw, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Task, ToastMessage } from '../types/taskora';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
  onUndoDelete: (task: Task, toastId: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({
  toasts,
  onDismiss,
  onUndoDelete,
}) => {
  return (
    <div
      className="pointer-events-none fixed right-4 bottom-20 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5 lg:bottom-6"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="pointer-events-auto relative overflow-hidden rounded-xl border border-slate-200 bg-white p-3.5 shadow-lg dark:border-slate-700/80 dark:bg-slate-900"
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5 shrink-0">
                {toast.variant === 'success' && (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                )}
                {toast.variant === 'info' && <Info className="h-4 w-4 text-indigo-500" />}
                {toast.variant === 'undo' && <Info className="h-4 w-4 text-amber-500" />}
                {toast.variant === 'error' && <AlertCircle className="h-4 w-4 text-rose-500" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {toast.title}
                </p>
                {toast.description && (
                  <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                    {toast.description}
                  </p>
                )}
              </div>

              {toast.variant === 'undo' && toast.undoTask && (
                <button
                  type="button"
                  onClick={() => onUndoDelete(toast.undoTask!, toast.id)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-600 transition-colors hover:bg-indigo-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:bg-indigo-500/15 dark:text-indigo-300 dark:hover:bg-indigo-500/25"
                >
                  <RotateCcw className="h-3 w-3" />
                  Undo
                </button>
              )}

              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                className="shrink-0 rounded-md p-1 text-slate-400 transition-colors hover:text-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:text-slate-300"
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {toast.variant === 'undo' && (
              <motion.div
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: 5, ease: 'linear' }}
                style={{ transformOrigin: 'left' }}
                className="absolute right-0 bottom-0 left-0 h-0.5 bg-indigo-500"
              />
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
