import { catMeta, timeLabel } from '../data';
import { dayAbbr } from '../date';
import type { Category, Task } from '../types';

interface Props {
  days: Date[];
  dayISOs: string[];
  tasksByDate: Record<string, Task[]>;
  categories: Category[];
  todayISO: string;
}

export function WeekOverview({ days, dayISOs, tasksByDate, categories, todayISO }: Props) {
  const weekTasks = dayISOs.flatMap((iso) => tasksByDate[iso] || []);

  const perCategory = categories
    .map((c) => {
      const items = weekTasks.filter((t) => t.category === c.id);
      const done = items.filter((t) => t.done).length;
      return {
        cat: c,
        total: items.length,
        done,
        pct: items.length ? Math.round((done / items.length) * 100) : 0,
      };
    })
    .filter((row) => row.total > 0);

  const pastUndone = dayISOs
    .map((iso, idx) => ({ iso, day: days[idx], items: (tasksByDate[iso] || []).filter((t) => !t.done) }))
    .filter(({ iso, items }) => iso < todayISO && items.length > 0);

  return (
    <div style={{ padding: '22px 32px', display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <div
          style={{
            font: '600 11px system-ui',
            letterSpacing: '.04em',
            textTransform: 'uppercase',
            color: 'oklch(60% 0.01 80)',
            marginBottom: 14,
          }}
        >
          This week by category
        </div>
        {perCategory.length === 0 && (
          <div style={{ font: '13px system-ui', color: 'oklch(58% 0.01 80)' }}>
            No activities planned this week yet.
          </div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {perCategory.map(({ cat, total, done, pct }) => {
            const meta = catMeta(categories, cat.id);
            return (
              <div key={cat.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 100, font: '12px system-ui', color: meta.fg, flex: 'none' }}>
                  {cat.label}
                </span>
                <div
                  style={{
                    flex: 1,
                    height: 6,
                    borderRadius: 3,
                    background: 'oklch(28% 0.006 80)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{ width: `${pct}%`, height: '100%', background: meta.dot, borderRadius: 3 }}
                  />
                </div>
                <span
                  style={{
                    width: 76,
                    flex: 'none',
                    textAlign: 'right',
                    font: '12px system-ui',
                    color: 'oklch(65% 0.01 80)',
                  }}
                >
                  {done}/{total} · {pct}%
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <div
          style={{
            font: '600 11px system-ui',
            letterSpacing: '.04em',
            textTransform: 'uppercase',
            color: 'oklch(60% 0.01 80)',
            marginBottom: 14,
          }}
        >
          Left undone
        </div>
        {pastUndone.length === 0 && (
          <div style={{ font: '13px system-ui', color: 'oklch(58% 0.01 80)' }}>
            Nothing left behind this week.
          </div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {pastUndone.map(({ iso, day, items }) => (
            <div key={iso}>
              <div style={{ font: '600 12px system-ui', color: 'oklch(80% 0.006 80)', marginBottom: 4 }}>
                {dayAbbr(day)}
              </div>
              {items.map((t) => (
                <div
                  key={t.id}
                  style={{
                    font: '12px system-ui',
                    color: 'oklch(65% 0.01 80)',
                    padding: '2px 0',
                  }}
                >
                  {t.title}
                  {t.time && <span style={{ color: 'oklch(52% 0.01 80)' }}> · {timeLabel(t.time)}</span>}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
