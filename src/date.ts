export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function fromISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function startOfDay(d: Date): Date {
  const r = new Date(d);
  r.setHours(0, 0, 0, 0);
  return r;
}

/** Monday of the week containing `d` (Mon=0 .. Sun=6 week). */
export function mondayOf(d: Date): Date {
  const r = startOfDay(d);
  const dow = (r.getDay() + 6) % 7;
  r.setDate(r.getDate() - dow);
  return r;
}

export function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

export function weekDates(monday: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

const DAY_ABBR = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAY_FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MONTH_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function dayAbbr(d: Date): string {
  return DAY_ABBR[(d.getDay() + 6) % 7];
}

export function dayFullLabel(d: Date): string {
  return `${DAY_FULL[(d.getDay() + 6) % 7]}, ${MONTH_FULL[d.getMonth()]} ${d.getDate()}`;
}

export function isSameDate(a: Date, b: Date): boolean {
  return toISODate(a) === toISODate(b);
}

/** Consecutive done days for a recurring task, walking backward from `fromISO`. */
export function streakForDef(
  defId: string,
  tasksByDate: Record<string, { defId?: string; done: boolean }[]>,
  fromISO: string,
): number {
  let count = 0;
  let date = fromISODate(fromISO);
  while (true) {
    const iso = toISODate(date);
    const task = tasksByDate[iso]?.find((t) => t.defId === defId);
    if (!task?.done) break;
    count++;
    date = addDays(date, -1);
  }
  return count;
}
