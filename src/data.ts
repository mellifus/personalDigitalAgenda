import type { Category, CategoryId, Priority } from './types';

/** Fixed id of the default Study category — topics attach to whichever category has this id. */
export const STUDY_CATEGORY_ID = 'study';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'gym', label: 'Gym', hue: 150 },
  { id: 'family', label: 'Family', hue: 20 },
  { id: 'project', label: 'Project X', hue: 260 },
  { id: 'jobs', label: 'Job Search', hue: 60 },
  { id: 'study', label: 'Study', hue: 300 },
];

const UNLABELED = {
  label: 'Unlabeled',
  dot: 'oklch(55% 0.006 80)',
  bg: 'oklch(28% 0.006 80)',
  fg: 'oklch(68% 0.006 80)',
};

export function catMeta(categories: Category[], id: CategoryId) {
  const c = categories.find((c) => c.id === id);
  if (!c) return UNLABELED;
  return {
    label: c.label,
    dot: `oklch(70% 0.14 ${c.hue})`,
    bg: `oklch(30% 0.06 ${c.hue})`,
    fg: `oklch(85% 0.07 ${c.hue})`,
  };
}

/** Spread new category hues around the color wheel via the golden angle. */
export function nextHue(existingCount: number): number {
  return Math.round((137.508 * existingCount) % 360);
}

export function priorityMeta(p: Priority) {
  if (p === 'high') return { label: 'High', color: 'oklch(68% 0.17 25)' };
  if (p === 'low') return { label: 'Low', color: 'oklch(48% 0.006 80)' };
  return { label: 'Medium', color: 'oklch(75% 0.14 70)' };
}

export function timeLabel(t: string): string {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}
