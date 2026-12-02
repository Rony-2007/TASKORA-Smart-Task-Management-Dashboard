import React, { useState } from 'react';
import {
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Flag,
  Pencil,
  RotateCw,
  Trash2,
} from 'lucide-react';
import { Category, Priority, Task } from '../types/taskora';
import {
  formatRelativeDeadline,
  formatTime12h,
  getTodayLocalDate,
  isOverdueTask,
} from '../utils/date';
import { CATEGORY_COLOR_TOKENS } from '../utils/storage';

interface TaskRowProps {
  task: Task;
  category?: Category;
  compact?: boolean;
  onToggleStatus: (taskId: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onRescheduleToday?: (taskId: string) => void;
}

const PRIORITY_META: Record<Priority, { label: string; textClass: string }> = {
  high: {
    label: 'High priority',
    textClass: 'text-rose-600 dark:text-rose-400',
  },
  medium: {
    label: 'Medium priority',
    textClass: 'text-amber-600 dark:text-amber-400',
  },
  low: {
    label: 'Low priority',
    textClass: 'text-slate-500 dark:text-slate-400',
  },
};

export const TaskRow: React.FC<TaskRowProps> = ({
  task,
  category,
  compact = false,
  onToggleStatus,
  onEdit,
  onDelete,
  onRescheduleToday,
}) => {
  const [expanded, setExpanded] = useState(false);
  const todayStr = getTodayLocalDate();
  const isCompleted = task.status === 'completed';
  const overdue = isOverdueTask(task, todayStr);
  const deadline = formatRelativeDeadline(task.dueDate, task.status, todayStr);
  const catToken = category ? CATEGORY_COLOR_TOKENS[category.color] : CATEGORY_COLOR_TOKENS.indigo;
  const priorityMeta = PRIORITY_META[task.priority];

  const deadlineTextClasses: Record<typeof deadline.tone, string> = {
    overdue: 'font-semibold text-rose-600 dark:text-rose-400',
    today: 'font-semibold text-indigo-600 dark:text-indigo-400',
    tomorrow: 'font-medium text-amber-600 dark:text-amber-400',
    upcoming: 'text-slate-500 dark:text-slate-400',
    completed: 'text-emerald-600 dark:text-emerald-400',
  };

  return (
    <div
      className={`group rounded-xl border transition-colors ${
        overdue
          ? 'border-rose-200/90 bg-rose-50/25 hover:border-rose-300 dark:border-rose-500/30 dark:bg-rose-950/15 dark:hover:border-rose-500/50'
          : isCompleted
          ? 'border-slate-200/80 bg-slate-50/70 dark:border-slate-800/80 dark:bg-slate-900/50'
          : 'border-slate-200 bg-white hover:border-indigo-200 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/40'
      } ${compact ? 'p-3' : 'p-3.5 sm:p-4'}`}
    >
      <div className="flex items-start gap-3">
        {/* Custom Animated Checkbox */}
        <button
          type="button"
          onClick={() => onToggleStatus(task.id)}
          aria-label={
            isCompleted ? `Mark "${task.title}" as pending` : `Mark "${task.title}" as completed`
          }
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${
            isCompleted
              ? 'animate-check-pop border-emerald-500 bg-emerald-500 text-white'
              : overdue
              ? 'border-rose-400 bg-white hover:border-rose-500 hover:bg-rose-50 dark:border-rose-500/60 dark:bg-slate-900 dark:hover:bg-rose-500/10'
              : 'border-slate-300 bg-white hover:border-indigo-500 hover:bg-indigo-50/50 dark:border-slate-600 dark:bg-slate-900 dark:hover:border-indigo-400'
          }`}
        >
          {isCompleted && <Check className="h-3.5 w-3.5 stroke-[3]" />}
        </button>

        {/* Main Content */}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p
                className={`text-sm font-semibold leading-snug break-words transition-colors ${
                  isCompleted
                    ? 'text-slate-400 line-through dark:text-slate-500'
                    : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {task.title}
              </p>

              {!compact && task.description && (
                <div className="mt-1">
                  <p
                    className={`text-xs leading-relaxed text-slate-500 dark:text-slate-400 ${
                      expanded ? '' : 'line-clamp-1'
                    }`}
                  >
                    {task.description}
                  </p>
                  {task.description.length > 90 && (
                    <button
                      type="button"
                      onClick={() => setExpanded((prev) => !prev)}
                      className="mt-0.5 inline-flex items-center gap-0.5 text-[11px] font-medium text-indigo-600 hover:text-indigo-700 focus:outline-none focus-visible:underline dark:text-indigo-400"
                    >
                      {expanded ? (
                        <>
                          Show less <ChevronUp className="h-3 w-3" />
                        </>
                      ) : (
                        <>
                          Read note <ChevronDown className="h-3 w-3" />
                        </>
                      )}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex shrink-0 items-center gap-1 opacity-100 transition-opacity sm:opacity-80 sm:group-hover:opacity-100">
              {overdue && onRescheduleToday && (
                <button
                  type="button"
                  onClick={() => onRescheduleToday(task.id)}
                  title="Reschedule to Today"
                  className="inline-flex whitespace-nowrap shrink-0 items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-rose-500/30 dark:bg-slate-800 dark:text-rose-300 dark:hover:bg-rose-500/15"
                >
                  <RotateCw className="h-3 w-3" />
                  <span className="hidden sm:inline">Today</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onEdit(task)}
                aria-label={`Edit "${task.title}"`}
                title="Edit task"
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(task)}
                aria-label={`Delete "${task.title}"`}
                title="Delete task"
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Clean Typographic Metadata Line */}
          <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
            <span
              className={`inline-flex items-center gap-1 font-mono tabular-nums ${
                deadlineTextClasses[deadline.tone]
              }`}
            >
              <Calendar className="h-3 w-3" />
              {deadline.label}
              {task.dueTime && (
                <span className="ml-1 inline-flex items-center gap-0.5 opacity-85">
                  <Clock className="h-3 w-3" />
                  {formatTime12h(task.dueTime)}
                </span>
              )}
            </span>

            {category && (
              <>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                  &middot;
                </span>
                <span className={`inline-flex items-center gap-1.5 font-medium ${catToken.text}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${catToken.dot}`} />
                  {category.name}
                </span>
              </>
            )}

            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              &middot;
            </span>
            <span className={`inline-flex items-center gap-1 font-medium ${priorityMeta.textClass}`}>
              <Flag className="h-3 w-3" />
              {priorityMeta.label}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
