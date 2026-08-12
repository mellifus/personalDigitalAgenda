import type { CSSProperties } from 'react';
import { dayAbbr, dayFullLabel } from '../date';
import type { Task } from '../types';

interface Props {
  days: Date[];
  dayISOs: string[];
  tasksByDate: Record<string, Task[]>;
  selectedIdx: number;
  todayISO: string;
  isCurrentWeek: boolean;
  selectedDaySummary: string;
  onSelect: (idx: number) => void;
  onPrevWeek: () => void;
  onNextWeek: () => void;
  onToday: () => void;
}

const navButtonStyle: CSSProperties = {
  border: 'none',
  background: 'none',
  color: 'oklch(60% 0.01 80)',
  font: '16px system-ui',
  cursor: 'pointer',
  padding: '2px 6px',
  lineHeight: 1,
};

export function DayStrip({
  days,
  dayISOs,
  tasksByDate,
  selectedIdx,
  todayISO,
  isCurrentWeek,
  selectedDaySummary,
  onSelect,
  onPrevWeek,
  onNextWeek,
  onToday,
}: Props) {
  const selected = days[selectedIdx];

  return (
    <div style={{ padding: '26px 32px 18px', borderBottom: '1px solid oklch(30% 0.006 80)' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          marginBottom: 8,
        }}
      >
        <button style={navButtonStyle} onClick={onPrevWeek} aria-label="Previous week">
          ‹
        </button>
        <button style={navButtonStyle} onClick={onNextWeek} aria-label="Next week">
          ›
        </button>
        {!isCurrentWeek && (
          <button
            onClick={onToday}
            style={{
              border: 'none',
              background: 'none',
              color: 'oklch(75% 0.08 250)',
              font: '600 12px system-ui',
              cursor: 'pointer',
              padding: '2px 6px',
            }}
          >
            Today
          </button>
        )}
      </div>

      <div style={{ display: 'flex', gap: 6, marginBottom: 18 }}>
        {days.map((d, idx) => {
          const iso = dayISOs[idx];
          const dayTasks = tasksByDate[iso] || [];
          const isSel = idx === selectedIdx;
          const isToday = iso === todayISO;
          const pct = dayTasks.length
            ? Math.round((dayTasks.filter((t) => t.done).length / dayTasks.length) * 100)
            : 0;

          return (
            <button
              key={iso}
              onClick={() => onSelect(idx)}
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
                padding: '8px 4px 10px',
                borderRadius: 10,
                border: '1px solid transparent',
                background: isSel ? 'oklch(27% 0.006 80)' : 'transparent',
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              <span
                style={{
                  font: '600 10px system-ui',
                  letterSpacing: '.04em',
                  color: 'oklch(60% 0.01 80)',
                  textTransform: 'uppercase',
                }}
              >
                {dayAbbr(d)}
              </span>
              <span
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  font: '600 13px system-ui',
                  background: isSel
                    ? 'oklch(88% 0.02 250)'
                    : isToday
                      ? 'oklch(32% 0.05 250)'
                      : 'transparent',
                  color: isSel ? 'oklch(18% 0.006 80)' : 'oklch(88% 0.006 80)',
                }}
              >
                {d.getDate()}
              </span>
              <div
                style={{
                  width: 26,
                  height: 3,
                  borderRadius: 2,
                  background: 'oklch(30% 0.006 80)',
                  overflow: 'hidden',
                  marginTop: 2,
                }}
              >
                <div
                  style={{
                    width: `${pct}%`,
                    height: '100%',
                    background: dayTasks.length ? 'oklch(70% 0.1 150)' : 'transparent',
                    borderRadius: 2,
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div>
          <div style={{ font: '600 21px/1.2 system-ui', color: 'oklch(94% 0.006 80)' }}>
            {dayFullLabel(selected)}
          </div>
          <div style={{ font: '13px/1.5 system-ui', color: 'oklch(62% 0.01 80)', marginTop: 2 }}>
            {selectedDaySummary}
          </div>
        </div>
      </div>
    </div>
  );
}
