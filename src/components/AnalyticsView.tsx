import React, { useState } from 'react';
import { Award, CheckCircle2, Clock, Flame, TrendingUp } from 'lucide-react';
import { Category, Task } from '../types/taskora';
import {
  computeCategoryStats,
  computeDailyActivity,
  computePriorityStats,
  computeSummaryMetrics,
} from '../utils/analytics';
import { getTodayLocalDate } from '../utils/date';
import { CATEGORY_COLOR_TOKENS } from '../utils/storage';

interface AnalyticsViewProps {
  tasks: Task[];
  categories: Category[];
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ tasks, categories }) => {
  const [rangeDays, setRangeDays] = useState<7 | 14>(7);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const todayStr = getTodayLocalDate();
  const metrics = computeSummaryMetrics(tasks, todayStr);
  const activity = computeDailyActivity(tasks, rangeDays, todayStr);
  const categoryStats = computeCategoryStats(tasks, categories, todayStr);
  const priorityStats = computePriorityStats(tasks, todayStr);

  const maxBarValue = Math.max(
    4,
    ...activity.map((pt) => pt.completedCount + pt.pendingScheduledCount + pt.overdueScheduledCount)
  );

  const chartW = 680;
  const chartH = 220;
  const padLeft = 32;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 34;
  const plotW = chartW - padLeft - padRight;
  const plotH = chartH - padTop - padBottom;
  const slotW = plotW / activity.length;
  const barW = Math.min(34, slotW * 0.56);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 text-balance dark:text-white">
          Productivity Analytics
        </h1>
        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
          Completion velocity, streak consistency, and category workload insights.
        </p>
      </div>

      {/* 4 Headline Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Completion Rate
            </span>
            <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold text-slate-900 tabular-nums dark:text-white">
            {metrics.completionRate}%
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {metrics.completed} of {metrics.total} tasks completed
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Current Streak
            </span>
            <Flame className="h-4.5 w-4.5 text-amber-500" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold text-slate-900 tabular-nums dark:text-white">
            {metrics.streak}{' '}
            <span className="text-base font-semibold text-slate-500 dark:text-slate-400">
              {metrics.streak === 1 ? 'day' : 'days'}
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Consecutive days with &ge;1 completion
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              On-Time Rate
            </span>
            <Clock className="h-4.5 w-4.5 text-indigo-500" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold text-slate-900 tabular-nums dark:text-white">
            {metrics.completed === 0 ? '—' : `${metrics.onTimeRate}%`}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {metrics.completed === 0
              ? 'No completed tasks yet'
              : 'Finished on or before due date'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Completed This Week
            </span>
            <Award className="h-4.5 w-4.5 text-violet-500" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold text-slate-900 tabular-nums dark:text-white">
            {metrics.completedThisWeek}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Tasks wrapped up since Sunday
          </p>
        </div>
      </div>

      {/* Interactive Daily Activity SVG Bar Chart */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-indigo-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Daily Activity Overview
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Completed tasks vs. remaining &amp; overdue tasks per day
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" />
                Completed
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-xs bg-amber-400" />
                Pending
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-xs bg-rose-500" />
                Overdue
              </span>
            </div>

            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800">
              {([7, 14] as const).map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => setRangeDays(days)}
                  className={`whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                    rangeDays === days
                      ? 'bg-white text-indigo-600 shadow-2xs dark:bg-slate-900 dark:text-indigo-400'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                  }`}
                >
                  {days}D
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* SVG Chart + Hover Detail Readout */}
        <div className="mt-5">
          <div className="mb-2 flex min-h-[34px] flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950/60">
            {hoveredIdx !== null && activity[hoveredIdx] ? (
              <>
                <span className="font-semibold text-slate-800 dark:text-slate-100">
                  {activity[hoveredIdx].shortDay}, {activity[hoveredIdx].label}
                </span>
                <div className="flex items-center gap-3 font-mono tabular-nums">
                  <span className="text-emerald-600 dark:text-emerald-400">
                    Completed: {activity[hoveredIdx].completedCount}
                  </span>
                  <span className="text-amber-600 dark:text-amber-400">
                    Pending: {activity[hoveredIdx].pendingScheduledCount}
                  </span>
                  <span className="text-rose-600 dark:text-rose-400">
                    Overdue: {activity[hoveredIdx].overdueScheduledCount}
                  </span>
                </div>
              </>
            ) : (
              <span className="text-slate-400 dark:text-slate-500">
                Hover or focus any day bar to inspect exact daily breakdown
              </span>
            )}
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="h-56 w-full min-w-[460px] select-none"
              role="img"
              aria-label={`${rangeDays}-day task activity bar chart`}
            >
              {/* Horizontal Gridlines */}
              {[0, 0.25, 0.5, 0.75, 1].map((step) => {
                const y = padTop + plotH * (1 - step);
                const tickVal = Math.round(maxBarValue * step);
                return (
                  <g key={step}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={chartW - padRight}
                      y2={y}
                      className="stroke-slate-100 dark:stroke-slate-800"
                      strokeWidth="1"
                    />
                    <text
                      x={padLeft - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-400 font-mono text-[10px] dark:fill-slate-500"
                    >
                      {tickVal}
                    </text>
                  </g>
                );
              })}

              {/* Stacked Bars */}
              {activity.map((pt, idx) => {
                const centerX = padLeft + slotW * idx + slotW / 2;
                const x = centerX - barW / 2;
                const compH = (pt.completedCount / maxBarValue) * plotH;
                const pendH = (pt.pendingScheduledCount / maxBarValue) * plotH;
                const overH = (pt.overdueScheduledCount / maxBarValue) * plotH;

                const baseY = padTop + plotH;
                const yComp = baseY - compH;
                const yPend = yComp - pendH;
                const yOver = yPend - overH;
                const isHovered = hoveredIdx === idx;

                return (
                  <g
                    key={pt.dateStr}
                    tabIndex={0}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    onFocus={() => setHoveredIdx(idx)}
                    onBlur={() => setHoveredIdx(null)}
                    className="cursor-pointer outline-none"
                    aria-label={`${pt.shortDay} ${pt.label}: ${pt.completedCount} completed, ${pt.pendingScheduledCount} pending, ${pt.overdueScheduledCount} overdue`}
                  >
                    <rect
                      x={padLeft + slotW * idx + 2}
                      y={padTop}
                      width={slotW - 4}
                      height={plotH}
                      rx="6"
                      className={
                        isHovered
                          ? 'fill-indigo-50/70 dark:fill-indigo-500/10'
                          : 'fill-transparent'
                      }
                    />

                    {compH > 0 && (
                      <rect
                        x={x}
                        y={yComp}
                        width={barW}
                        height={compH}
                        rx="3"
                        className="fill-emerald-500 transition-opacity"
                        opacity={hoveredIdx !== null && !isHovered ? 0.65 : 1}
                      />
                    )}

                    {pendH > 0 && (
                      <rect
                        x={x}
                        y={yPend}
                        width={barW}
                        height={pendH}
                        rx="3"
                        className="fill-amber-400 transition-opacity"
                        opacity={hoveredIdx !== null && !isHovered ? 0.65 : 1}
                      />
                    )}

                    {overH > 0 && (
                      <rect
                        x={x}
                        y={yOver}
                        width={barW}
                        height={overH}
                        rx="3"
                        className="fill-rose-500 transition-opacity"
                        opacity={hoveredIdx !== null && !isHovered ? 0.65 : 1}
                      />
                    )}

                    <text
                      x={centerX}
                      y={chartH - 12}
                      textAnchor="middle"
                      className={`text-[10px] font-medium ${
                        pt.dateStr === todayStr
                          ? 'fill-indigo-600 font-bold dark:fill-indigo-400'
                          : 'fill-slate-500 dark:fill-slate-400'
                      }`}
                    >
                      {rangeDays === 7 ? pt.shortDay : pt.label.split(' ')[1]}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </section>

      {/* Bottom Row: Category Breakdown + Priority Workload Distribution */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Ranked Category Breakdown */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Category Breakdown
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Ranked by total scheduled tasks and completion rate
          </p>

          <div className="mt-5 space-y-4">
            {categoryStats.map((stat) => {
              const token = CATEGORY_COLOR_TOKENS[stat.category.color];
              return (
                <div key={stat.category.id}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200">
                      <span className={`h-2.5 w-2.5 rounded-full ${token.dot}`} />
                      {stat.category.name}
                    </span>
                    <span className="font-mono text-slate-500 tabular-nums dark:text-slate-400">
                      {stat.completed}/{stat.total} completed &middot;{' '}
                      <strong className="text-slate-800 dark:text-slate-200">
                        {stat.completionRate}%
                      </strong>
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${token.bar}`}
                      style={{ width: `${stat.completionRate}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Priority Workload Distribution */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Priority Workload Distribution
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Completed vs. pending tasks across priority levels
          </p>

          <div className="mt-5 space-y-4">
            {priorityStats.map((p) => {
              const compPct = p.total === 0 ? 0 : Math.round((p.completed / p.total) * 100);
              const pendPct = p.total === 0 ? 0 : 100 - compPct;
              const badgeDot =
                p.priority === 'high'
                  ? 'bg-rose-500'
                  : p.priority === 'medium'
                  ? 'bg-amber-500'
                  : 'bg-slate-400';

              return (
                <div
                  key={p.priority}
                  className="border-b border-slate-100 pb-4 last:border-b-0 last:pb-0 dark:border-slate-800"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200">
                      <span className={`h-2.5 w-2.5 rounded-full ${badgeDot}`} />
                      {p.label}
                    </span>
                    <span className="font-mono text-slate-500 tabular-nums dark:text-slate-400">
                      {p.completed} done &middot; {p.pending} pending
                      {p.overdue > 0 ? ` (${p.overdue} overdue)` : ''}
                    </span>
                  </div>

                  <div className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    {compPct > 0 && (
                      <div
                        className="h-full bg-emerald-500 transition-all duration-300"
                        style={{ width: `${compPct}%` }}
                        title={`Completed: ${p.completed}`}
                      />
                    )}
                    {pendPct > 0 && (
                      <div
                        className={`h-full transition-all duration-300 ${
                          p.priority === 'high'
                            ? 'bg-rose-400'
                            : p.priority === 'medium'
                            ? 'bg-amber-400'
                            : 'bg-slate-400 dark:bg-slate-600'
                        }`}
                        style={{ width: `${pendPct}%` }}
                        title={`Pending: ${p.pending}`}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
