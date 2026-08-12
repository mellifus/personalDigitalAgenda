import { useState } from 'react';
import { catMeta } from '../data';
import type { Category } from '../types';

interface Props {
  categories: Category[];
  onAdd: (label: string) => void;
  onRename: (id: string, label: string) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export function CategoryManager({ categories, onAdd, onRename, onDelete, onClose }: Props) {
  const [newLabel, setNewLabel] = useState('');

  function submitAdd() {
    const trimmed = newLabel.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setNewLabel('');
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 50,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 380,
          maxWidth: 'calc(100vw - 48px)',
          maxHeight: 'calc(100vh - 96px)',
          overflow: 'auto',
          background: 'oklch(21% 0.006 80)',
          border: '1px solid oklch(30% 0.006 80)',
          borderRadius: 12,
          padding: 20,
          boxShadow: '0 8px 30px rgba(0,0,0,.4)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <div style={{ font: '600 15px system-ui', color: 'oklch(94% 0.006 80)' }}>
            Manage categories
          </div>
          <button
            type="button"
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

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {categories.map((c) => {
            const meta = catMeta(categories, c.id);
            return (
              <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: meta.dot,
                    flex: 'none',
                  }}
                />
                <input
                  value={c.label}
                  onChange={(e) => onRename(c.id, e.target.value)}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    border: '1px solid oklch(32% 0.006 80)',
                    borderRadius: 8,
                    padding: '7px 10px',
                    font: '13px system-ui',
                    color: 'oklch(90% 0.006 80)',
                    background: 'oklch(23% 0.006 80)',
                    outline: 'none',
                  }}
                />
                <button
                  type="button"
                  onClick={() => onDelete(c.id)}
                  disabled={categories.length <= 1}
                  title={categories.length <= 1 ? 'At least one category is required' : 'Delete'}
                  style={{
                    border: 'none',
                    background: 'none',
                    color: categories.length <= 1 ? 'oklch(38% 0.006 80)' : 'oklch(60% 0.01 80)',
                    font: '13px system-ui',
                    cursor: categories.length <= 1 ? 'not-allowed' : 'pointer',
                    lineHeight: 1,
                    padding: 4,
                    flex: 'none',
                  }}
                >
                  ✕
                </button>
              </div>
            );
          })}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            marginTop: 14,
            paddingTop: 14,
            borderTop: '1px solid oklch(30% 0.006 80)',
          }}
        >
          <input
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submitAdd();
            }}
            placeholder="New category…"
            style={{
              flex: 1,
              minWidth: 0,
              border: '1px solid oklch(32% 0.006 80)',
              borderRadius: 8,
              padding: '7px 10px',
              font: '13px system-ui',
              color: 'oklch(90% 0.006 80)',
              background: 'oklch(23% 0.006 80)',
              outline: 'none',
            }}
          />
          <button
            type="button"
            onClick={submitAdd}
            disabled={!newLabel.trim()}
            style={{
              border: 'none',
              borderRadius: 8,
              padding: '7px 14px',
              font: '600 12px system-ui',
              color: 'oklch(18% 0.006 80)',
              background: newLabel.trim() ? 'oklch(88% 0.02 250)' : 'oklch(45% 0.02 250)',
              cursor: newLabel.trim() ? 'pointer' : 'not-allowed',
            }}
          >
            Add
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          style={{
            marginTop: 18,
            width: '100%',
            border: '1px solid oklch(32% 0.006 80)',
            background: 'oklch(23% 0.006 80)',
            color: 'oklch(85% 0.006 80)',
            borderRadius: 8,
            padding: '9px 14px',
            font: '600 13px system-ui',
            cursor: 'pointer',
          }}
        >
          Done
        </button>
      </div>
    </div>
  );
}
