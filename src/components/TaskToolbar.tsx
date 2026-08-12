import { useState } from 'react';
import { STUDY_CATEGORY_ID, catMeta, priorityMeta } from '../data';
import type { Category, CategoryId, Priority, StudyTopic } from '../types';
import { CategoryManager } from './CategoryManager';
import { TopicManager } from './TopicManager';

interface Props {
  categories: Category[];
  onAddCategory: (label: string) => void;
  onRenameCategory: (id: string, label: string) => void;
  onDeleteCategory: (id: string) => void;
  topics: StudyTopic[];
  onAddTopic: (label: string) => void;
  onRenameTopic: (id: string, label: string) => void;
  onUpdateTopicNotes: (id: string, notes: string) => void;
  onDeleteTopic: (id: string) => void;
  newTitle: string;
  setNewTitle: (v: string) => void;
  newTime: string;
  setNewTime: (v: string) => void;
  newCategory: CategoryId;
  setNewCategory: (v: CategoryId) => void;
  newPriority: Priority;
  setNewPriority: (v: Priority) => void;
  newRecurring: boolean;
  setNewRecurring: (v: boolean) => void;
  newTopicId: string;
  setNewTopicId: (v: string) => void;
  addTask: () => void;
}

const PRIORITIES: Priority[] = ['low', 'medium', 'high'];

export function TaskToolbar({
  categories,
  onAddCategory,
  onRenameCategory,
  onDeleteCategory,
  topics,
  onAddTopic,
  onRenameTopic,
  onUpdateTopicNotes,
  onDeleteTopic,
  newTitle,
  setNewTitle,
  newTime,
  setNewTime,
  newCategory,
  setNewCategory,
  newPriority,
  setNewPriority,
  newRecurring,
  setNewRecurring,
  newTopicId,
  setNewTopicId,
  addTask,
}: Props) {
  const [managerOpen, setManagerOpen] = useState(false);
  const [topicManagerOpen, setTopicManagerOpen] = useState(false);
  const canAdd = newTitle.trim().length > 0;
  const isStudy = newCategory === STUDY_CATEGORY_ID;

  return (
    <div
      style={{
        padding: '18px 32px',
        borderBottom: '1px solid oklch(30% 0.006 80)',
        background: 'oklch(19% 0.006 80)',
      }}
    >
      <div
        style={{
          display: 'flex',
          gap: 8,
          flexWrap: 'wrap',
          marginBottom: 12,
          alignItems: 'center',
        }}
      >
        {categories.map((c) => {
          const meta = catMeta(categories, c.id);
          const active = newCategory === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setNewCategory(c.id)}
              style={{
                border: `1px solid ${active ? meta.dot : 'oklch(32% 0.006 80)'}`,
                background: active ? meta.bg : 'oklch(23% 0.006 80)',
                color: active ? meta.fg : 'oklch(72% 0.01 80)',
                borderRadius: 20,
                padding: '6px 14px',
                font: '12px system-ui',
                cursor: 'pointer',
                fontWeight: active ? 600 : 400,
              }}
            >
              {c.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setManagerOpen(true)}
          style={{
            border: 'none',
            background: 'none',
            color: 'oklch(60% 0.01 80)',
            font: '12px system-ui',
            textDecoration: 'underline',
            cursor: 'pointer',
            padding: '6px 4px',
          }}
        >
          Edit categories
        </button>
      </div>

      {isStudy && (
        <div
          style={{
            display: 'flex',
            gap: 8,
            flexWrap: 'wrap',
            marginBottom: 12,
            alignItems: 'center',
          }}
        >
          {topics.map((t) => {
            const active = newTopicId === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setNewTopicId(active ? '' : t.id)}
                style={{
                  border: `1px solid ${active ? 'oklch(75% 0.1 300)' : 'oklch(32% 0.006 80)'}`,
                  background: active ? 'oklch(30% 0.06 300)' : 'oklch(23% 0.006 80)',
                  color: active ? 'oklch(85% 0.07 300)' : 'oklch(72% 0.01 80)',
                  borderRadius: 20,
                  padding: '5px 12px',
                  font: '11.5px system-ui',
                  cursor: 'pointer',
                  fontWeight: active ? 600 : 400,
                }}
              >
                {t.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setTopicManagerOpen(true)}
            style={{
              border: 'none',
              background: 'none',
              color: 'oklch(60% 0.01 80)',
              font: '12px system-ui',
              textDecoration: 'underline',
              cursor: 'pointer',
              padding: '5px 4px',
            }}
          >
            {topics.length === 0 ? 'Add a topic' : 'Edit topics'}
          </button>
        </div>
      )}

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          className="dl-input"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') addTask();
          }}
          placeholder="Add an activity…"
          style={{
            flex: 1,
            minWidth: 180,
            border: '1px solid oklch(32% 0.006 80)',
            borderRadius: 8,
            padding: '9px 12px',
            font: '14px system-ui',
            color: 'oklch(90% 0.006 80)',
            background: 'oklch(23% 0.006 80)',
            outline: 'none',
          }}
        />
        <input
          type="time"
          value={newTime}
          onChange={(e) => setNewTime(e.target.value)}
          style={{
            border: '1px solid oklch(32% 0.006 80)',
            borderRadius: 8,
            padding: '8px 10px',
            font: '13px system-ui',
            color: 'oklch(90% 0.006 80)',
            background: 'oklch(23% 0.006 80)',
            outline: 'none',
            colorScheme: 'dark',
          }}
        />
        <div
          style={{
            display: 'flex',
            border: '1px solid oklch(32% 0.006 80)',
            borderRadius: 8,
            overflow: 'hidden',
          }}
        >
          {PRIORITIES.map((p, i) => {
            const meta = priorityMeta(p);
            const active = newPriority === p;
            return (
              <button
                key={p}
                type="button"
                onClick={() => setNewPriority(p)}
                style={{
                  border: 'none',
                  borderRight: i < 2 ? '1px solid oklch(32% 0.006 80)' : 'none',
                  padding: '8px 12px',
                  font: '12px system-ui',
                  cursor: 'pointer',
                  background: active ? 'oklch(30% 0.006 80)' : 'oklch(23% 0.006 80)',
                  color: active ? 'oklch(94% 0.006 80)' : 'oklch(62% 0.01 80)',
                  fontWeight: active ? 600 : 400,
                }}
              >
                {meta.label}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => setNewRecurring(!newRecurring)}
          style={{
            border: `1px solid ${newRecurring ? 'oklch(88% 0.02 250)' : 'oklch(32% 0.006 80)'}`,
            background: newRecurring ? 'oklch(30% 0.006 80)' : 'oklch(23% 0.006 80)',
            color: 'oklch(85% 0.006 80)',
            borderRadius: 8,
            padding: '8px 14px',
            font: '12px system-ui',
            cursor: 'pointer',
          }}
        >
          ↻ Repeats
        </button>
        <button
          type="button"
          onClick={addTask}
          disabled={!canAdd}
          title={canAdd ? undefined : 'Type an activity name first'}
          style={{
            border: 'none',
            borderRadius: 8,
            padding: '9px 18px',
            font: '600 13px system-ui',
            color: canAdd ? 'oklch(18% 0.006 80)' : 'oklch(55% 0.006 80)',
            background: canAdd ? 'oklch(88% 0.02 250)' : 'oklch(30% 0.006 80)',
            cursor: canAdd ? 'pointer' : 'not-allowed',
          }}
        >
          Add
        </button>
      </div>

      {managerOpen && (
        <CategoryManager
          categories={categories}
          onAdd={onAddCategory}
          onRename={onRenameCategory}
          onDelete={onDeleteCategory}
          onClose={() => setManagerOpen(false)}
        />
      )}
      {topicManagerOpen && (
        <TopicManager
          topics={topics}
          onAdd={onAddTopic}
          onRename={onRenameTopic}
          onUpdateNotes={onUpdateTopicNotes}
          onDelete={onDeleteTopic}
          onClose={() => setTopicManagerOpen(false)}
        />
      )}
    </div>
  );
}
