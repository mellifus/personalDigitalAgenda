export type CategoryId = string;
export type Priority = 'low' | 'medium' | 'high';

/** User-editable — can be renamed, added, or deleted at runtime. */
export interface Category {
  id: string;
  label: string;
  hue: number;
}

export interface Task {
  id: string;
  /** Present when this instance was generated from a RecurringDef. */
  defId?: string;
  category: CategoryId;
  /** Present when category is the Study category — links to a StudyTopic. */
  topicId?: string;
  title: string;
  /** 'HH:MM' 24h, or '' for "Anytime". */
  time: string;
  priority: Priority;
  recurring: boolean;
  done: boolean;
  note: string;
  /** Derived, not persisted — consecutive done days through the viewed date. */
  streak?: number;
}

/** A subject being studied (e.g. "GenAI", "Automation") — carries its own running notes. */
export interface StudyTopic {
  id: string;
  label: string;
  notes: string;
}

/** A recurring task's template — materializes into every day of any week the user views. */
export interface RecurringDef {
  id: string;
  category: CategoryId;
  topicId?: string;
  title: string;
  time: string;
  priority: Priority;
}
