import type { Category, StudyTopic, Task } from '../types';
import { TaskCard } from './TaskCard';
import { TaskDrawer } from './TaskDrawer';

interface BoardGroup {
  label: string;
  items: Task[];
}

interface Props {
  hasTasks: boolean;
  boardGroups: BoardGroup[];
  categories: Category[];
  topics: StudyTopic[];
  expandedTask: Task | null;
  onExpand: (id: string) => void;
  onToggleDone: (id: string) => void;
  onDelete: (id: string) => void;
  onCloseDrawer: () => void;
  onNoteChange: (id: string, val: string) => void;
}

export function BoardView({
  hasTasks,
  boardGroups,
  categories,
  topics,
  expandedTask,
  onExpand,
  onToggleDone,
  onDelete,
  onCloseDrawer,
  onNoteChange,
}: Props) {
  if (!hasTasks) {
    return (
      <div
        style={{
          padding: '70px 32px',
          textAlign: 'center',
          color: 'oklch(58% 0.01 80)',
          font: '14px system-ui',
        }}
      >
        No activities planned for this day yet.
      </div>
    );
  }

  return (
    <div style={{ position: 'relative' }}>
      <div
        className="dl-scroll"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3,1fr)',
          gap: 0,
          maxHeight: 520,
          overflow: 'auto',
        }}
      >
        {boardGroups.map((grp) => (
          <div
            key={grp.label}
            style={{ padding: '22px 20px', borderRight: '1px solid oklch(28% 0.006 80)' }}
          >
            <div
              style={{
                font: '600 11px system-ui',
                letterSpacing: '.04em',
                textTransform: 'uppercase',
                color: 'oklch(60% 0.01 80)',
                marginBottom: 14,
              }}
            >
              {grp.label}
            </div>
            {grp.items.map((item) => (
              <TaskCard
                key={item.id}
                task={item}
                categories={categories}
                topics={topics}
                expanded={expandedTask?.id === item.id}
                onExpand={() => onExpand(item.id)}
                onToggleDone={() => onToggleDone(item.id)}
                onDelete={() => onDelete(item.id)}
              />
            ))}
          </div>
        ))}
      </div>

      {expandedTask && (
        <TaskDrawer
          task={expandedTask}
          categories={categories}
          topics={topics}
          onClose={onCloseDrawer}
          onNoteChange={(val) => onNoteChange(expandedTask.id, val)}
          onDelete={() => onDelete(expandedTask.id)}
        />
      )}
    </div>
  );
}
