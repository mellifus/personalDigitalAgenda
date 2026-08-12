import { catMeta, priorityMeta, timeLabel } from '../data';
import type { Category, StudyTopic, Task } from '../types';

interface Props {
  task: Task;
  categories: Category[];
  topics: StudyTopic[];
  onClose: () => void;
  onNoteChange: (val: string) => void;
  onDelete: () => void;
}

export function TaskDrawer({ task, categories, topics, onClose, onNoteChange, onDelete }: Props) {
  const cat = catMeta(categories, task.category);
  const pri = priorityMeta(task.priority);
  const topic = task.topicId ? topics.find((t) => t.id === task.topicId) : undefined;

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        width: 320,
        background: 'oklch(19% 0.006 80)',
        borderLeft: '1px solid oklch(30% 0.006 80)',
        boxShadow: '-8px 0 24px rgba(0,0,0,.4)',
        padding: 24,
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: 18,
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
          <span style={{ font: '12px system-ui', color: 'oklch(70% 0.08 300)' }}>
            {topic.label}
          </span>
        )}
        <button
          onClick={onClose}
          style={{
            border: 'none',
            background: 'none',
            font: '16px system-ui',
            color: 'oklch(60% 0.01 80)',
            cursor: 'pointer',
            lineHeight: 1,
          }}
        >
          ✕
        </button>
      </div>
      <div
        style={{
          font: '600 17px/1.3 system-ui',
          marginBottom: 10,
          color: 'oklch(94% 0.006 80)',
        }}
      >
        {task.title}
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          marginBottom: 20,
          font: '13px system-ui',
          color: 'oklch(60% 0.01 80)',
        }}
      >
        {task.time && <span>{timeLabel(task.time)}</span>}
        <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: pri.color,
              display: 'inline-block',
            }}
          />
          {pri.label}
        </span>
        {task.recurring && <span>↻ Repeats</span>}
      </div>
      <label
        style={{
          font: '600 11px system-ui',
          letterSpacing: '.04em',
          textTransform: 'uppercase',
          color: 'oklch(60% 0.01 80)',
          display: 'block',
          marginBottom: 8,
        }}
      >
        Note
      </label>
      <textarea
        value={task.note}
        onChange={(e) => onNoteChange(e.target.value)}
        placeholder="Add a note…"
        style={{
          width: '100%',
          minHeight: 140,
          border: '1px solid oklch(32% 0.006 80)',
          borderRadius: 8,
          padding: '10px 12px',
          font: '13px/1.5 system-ui',
          color: 'oklch(90% 0.006 80)',
          background: 'oklch(23% 0.006 80)',
          outline: 'none',
          resize: 'vertical',
          boxSizing: 'border-box',
          fontFamily: 'inherit',
        }}
      />
      <button
        onClick={onDelete}
        style={{
          marginTop: 14,
          border: '1px solid oklch(40% 0.1 25)',
          background: 'none',
          color: 'oklch(70% 0.15 25)',
          borderRadius: 8,
          padding: '8px 14px',
          font: '12px system-ui',
          cursor: 'pointer',
        }}
      >
        Delete activity
      </button>
    </div>
  );
}
