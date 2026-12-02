import { Task } from '../types/taskora';

const pad2 = (n: number): string => String(n).padStart(2, '0');

export function formatDateToLocalYYYYMMDD(date: Date): string {
  const year = date.getFullYear();
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  return `${year}-${month}-${day}`;
}

export function getTodayLocalDate(): string {
  return formatDateToLocalYYYYMMDD(new Date());
}

export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return new Date();
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

export function isValidYYYYMMDD(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

export function addDaysToLocalDate(dateStr: string, days: number): string {
  const dt = parseLocalDate(dateStr);
  dt.setDate(dt.getDate() + days);
  return formatDateToLocalYYYYMMDD(dt);
}

export function diffDaysLocal(fromDateStr: string, toDateStr: string): number {
  const from = parseLocalDate(fromDateStr);
  const to = parseLocalDate(toDateStr);
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((to.getTime() - from.getTime()) / msPerDay);
}

export function getLocalDateFromISO(isoString: string): string {
  const dt = new Date(isoString);
  if (Number.isNaN(dt.getTime())) return getTodayLocalDate();
  return formatDateToLocalYYYYMMDD(dt);
}

export function isOverdueTask(task: Task, todayStr: string = getTodayLocalDate()): boolean {
  return task.status === 'pending' && task.dueDate < todayStr;
}

export function formatTime12h(timeStr?: string): string {
  if (!timeStr || !/^\d{2}:\d{2}$/.test(timeStr)) return '';
  const [hStr, mStr] = timeStr.split(':');
  const h = Number(hStr);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${mStr} ${suffix}`;
}

export function formatDisplayDate(
  dateStr: string,
  options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' }
): string {
  return parseLocalDate(dateStr).toLocaleDateString(undefined, options);
}

export function formatHeaderDate(): string {
  return new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export interface DeadlineBadgeInfo {
  label: string;
  tone: 'overdue' | 'today' | 'tomorrow' | 'upcoming' | 'completed';
}

export function formatRelativeDeadline(
  dueDate: string,
  status: Task['status'],
  todayStr: string = getTodayLocalDate()
): DeadlineBadgeInfo {
  if (status === 'completed') {
    return {
      label:
        dueDate === todayStr
          ? 'Today'
          : formatDisplayDate(dueDate, { month: 'short', day: 'numeric' }),
      tone: 'completed',
    };
  }

  const diff = diffDaysLocal(todayStr, dueDate);
  if (diff < 0) {
    const overdueDays = Math.abs(diff);
    return {
      label: `Overdue by ${overdueDays}d`,
      tone: 'overdue',
    };
  }
  if (diff === 0) {
    return { label: 'Due Today', tone: 'today' };
  }
  if (diff === 1) {
    return { label: 'Tomorrow', tone: 'tomorrow' };
  }
  if (diff <= 6) {
    return {
      label: parseLocalDate(dueDate).toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }),
      tone: 'upcoming',
    };
  }
  return {
    label: formatDisplayDate(dueDate, { month: 'short', day: 'numeric' }),
    tone: 'upcoming',
  };
}

export interface CalendarCellDate {
  dateStr: string;
  dayNumber: number;
  inCurrentMonth: boolean;
}

export function getMonthGridDates(year: number, monthIndex: number): CalendarCellDate[] {
  const firstDay = new Date(year, monthIndex, 1);
  const startWeekday = firstDay.getDay();
  const gridStart = new Date(year, monthIndex, 1 - startWeekday);

  const cells: CalendarCellDate[] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
    cells.push({
      dateStr: formatDateToLocalYYYYMMDD(d),
      dayNumber: d.getDate(),
      inCurrentMonth: d.getMonth() === monthIndex,
    });
  }
  return cells;
}

export function getLastNDays(n: number, endDateStr: string = getTodayLocalDate()): string[] {
  const days: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    days.push(addDaysToLocalDate(endDateStr, -i));
  }
  return days;
}

export function getCurrentWeekDates(todayStr: string = getTodayLocalDate()): string[] {
  const dt = parseLocalDate(todayStr);
  const dayOfWeek = dt.getDay();
  const startOfWeek = addDaysToLocalDate(todayStr, -dayOfWeek);
  return Array.from({ length: 7 }, (_, i) => addDaysToLocalDate(startOfWeek, i));
}
