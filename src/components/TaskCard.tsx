import { catMeta, priorityMeta, timeLabel } from '../data';
import type { Category, StudyTopic, Task } from '../types';

interface Props {
  task: Task;
  categories: Category[];
  topics: StudyTopic[];
  expanded: boolean;
  onExpand: () => void;
  onToggleDone: () => void;
  onDelete: () => void;
}

export function TaskCard({
  task,
  categories,
  topics,
  expanded,
  onExpand,
  onToggleDone,
  onDelete,
}: Props) {
  const cat = catMeta(categories, task.category);
  const pri = priorityMeta(task.priority);
  const topic = task.topicId ? topics.find((t) => t.id === task.topicId) : undefined;

  return (
    <div
      onClick={onExpand}
      style={{
        background: expanded ? 'oklch(25% 0.006 80)' : 'oklch(22.5% 0.006 80)',
        border: '1px solid oklch(30% 0.006 80)',
        borderRadius: 10,
        padding: 12,
        marginBottom: 10,
        cursor: 'pointer',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <div
          onClick={(e) => {
            e.stopPropagation();
            onToggleDone();
          }}
          style={{
            width: 20,
            height: 20,
            borderRadius: 6,
            border: `1.5px solid ${task.done ? cat.dot : 'oklch(42% 0.006 80)'}`,
            background: task.done ? cat.dot : 'transparent',
            color: 'oklch(15% 0.006 80)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 12,
            flex: 'none',
            cursor: 'pointer',
            marginTop: 1,
          }}
        >
          {task.done ? '✓' : null}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: 6,
            }}
          >
            <div
              style={{
                font: '600 13.5px/1.3 system-ui',
                color: task.done ? 'oklch(52% 0.006 80)' : 'oklch(92% 0.006 80)',
                textDecoration: task.done ? 'line-through' : 'none',
              }}
            >
              {task.title}
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              style={{
                border: 'none',
                background: 'none',
                color: 'oklch(50% 0.01 80)',
                font: '13px system-ui',
                cursor: 'pointer',
                lineHeight: 1,
                padding: 0,
                flex: 'none',
              }}
            >
              ✕
            </button>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              marginTop: 7,
              flexWrap: 'wrap',
            }}
          >
            <span
              style={{
                background: cat.bg,
                color: cat.fg,
                borderRadius: 20,
                padding: '3px 10px',
                font: '11px system-ui',
                fontWeight: 600,
              }}
            >
              {cat.label}
            </span>
            {topic && (
              <span style={{ font: '11px system-ui', color: 'oklch(70% 0.08 300)' }}>
                {topic.label}
              </span>
            )}
            {task.time && (
              <span style={{ font: '11px system-ui', color: 'oklch(60% 0.01 80)' }}>
                {timeLabel(task.time)}
              </span>
            )}
            {task.recurring && (
              <span style={{ font: '11px system-ui', color: 'oklch(60% 0.01 80)' }}>↻</span>
            )}
            {task.recurring && !!task.streak && (
              <span style={{ font: '11px system-ui', color: 'oklch(70% 0.15 50)' }}>
                🔥 {task.streak}
              </span>
            )}
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                background: pri.color,
                display: 'inline-block',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
