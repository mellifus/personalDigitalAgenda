import { useEffect, useMemo, useState } from 'react';
import type { Category, CategoryId, Priority, RecurringDef, StudyTopic, Task } from './types';
import { addDays, mondayOf, streakForDef, toISODate, weekDates } from './date';
import { DEFAULT_CATEGORIES, STUDY_CATEGORY_ID, nextHue } from './data';
import { supabase } from './lib/supabaseClient';

function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}

const GROUPS_DEF = [
  { label: 'Morning', test: (t: Task) => !!t.time && t.time < '12:00' },
  { label: 'Afternoon', test: (t: Task) => !!t.time && t.time >= '12:00' && t.time < '17:00' },
  { label: 'Evening / Anytime', test: (t: Task) => !t.time || t.time >= '17:00' },
];

type TaskRow = {
  id: string;
  def_id: string | null;
  date: string;
  category: string;
  topic_id: string | null;
  title: string;
  time: string;
  priority: Priority;
  recurring: boolean;
  done: boolean;
  note: string;
};

function rowToTask(r: TaskRow): Task {
  return {
    id: r.id,
    defId: r.def_id ?? undefined,
    category: r.category,
    topicId: r.topic_id ?? undefined,
    title: r.title,
    time: r.time,
    priority: r.priority,
    recurring: r.recurring,
    done: r.done,
    note: r.note,
  };
}

function taskToRow(userId: string, iso: string, t: Task) {
  return {
    id: t.id,
    user_id: userId,
    def_id: t.defId ?? null,
    date: iso,
    category: t.category,
    topic_id: t.topicId ?? null,
    title: t.title,
    time: t.time,
    priority: t.priority,
    recurring: t.recurring,
    done: t.done,
    note: t.note,
  };
}

export function useDashboard(userId: string) {
  const today = useMemo(() => new Date(), []);
  const todayISO = useMemo(() => toISODate(today), [today]);

  const [weekStart, setWeekStart] = useState<string>(() => toISODate(mondayOf(today)));
  const [selectedIdx, setSelectedIdx] = useState<number>(() => (today.getDay() + 6) % 7);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [tasksByDate, setTasksByDate] = useState<Record<string, Task[]>>({});
  const [recurringDefs, setRecurringDefs] = useState<RecurringDef[]>([]);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [topics, setTopics] = useState<StudyTopic[]>([]);

  const [newTitle, setNewTitle] = useState('');
  const [newTime, setNewTime] = useState('');
  const [newCategory, setNewCategory] = useState<CategoryId>(DEFAULT_CATEGORIES[0]?.id ?? '');
  const [newPriority, setNewPriority] = useState<Priority>('medium');
  const [newRecurring, setNewRecurring] = useState(false);
  const [newTopicId, setNewTopicId] = useState<string>('');

  // Initial load from Supabase. Seeds default categories on a brand-new account.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [catRes, recRes, taskRes, topicRes] = await Promise.all([
        supabase.from('categories').select('*').eq('user_id', userId),
        supabase.from('recurring_defs').select('*').eq('user_id', userId),
        supabase.from('tasks').select('*').eq('user_id', userId),
        supabase.from('study_topics').select('*').eq('user_id', userId),
      ]);
      if (cancelled) return;

      setTopics(
        (topicRes.data ?? []).map(
          (r): StudyTopic => ({ id: r.id, label: r.label, notes: r.notes }),
        ),
      );

      let cats = (catRes.data ?? []).map(
        (r): Category => ({ id: r.id, label: r.label, hue: r.hue }),
      );
      if (cats.length === 0) {
        cats = DEFAULT_CATEGORIES;
        await supabase
          .from('categories')
          .insert(cats.map((c) => ({ id: c.id, user_id: userId, label: c.label, hue: c.hue })));
      }
      setCategories(cats);
      setNewCategory(cats[0]?.id ?? '');

      setRecurringDefs(
        (recRes.data ?? []).map(
          (r): RecurringDef => ({
            id: r.id,
            category: r.category,
            topicId: r.topic_id ?? undefined,
            title: r.title,
            time: r.time,
            priority: r.priority,
          }),
        ),
      );

      const byDate: Record<string, Task[]> = {};
      for (const r of (taskRes.data ?? []) as TaskRow[]) {
        (byDate[r.date] ??= []).push(rowToTask(r));
      }
      setTasksByDate(byDate);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const days = useMemo(() => {
    const [y, m, d] = weekStart.split('-').map(Number);
    return weekDates(new Date(y, m - 1, d));
  }, [weekStart]);
  const dayISOs = useMemo(() => days.map(toISODate), [days]);

  // Materialize recurring defs onto every date of the visible week, then sync the new rows.
  useEffect(() => {
    if (loading || recurringDefs.length === 0) return;
    const added: { iso: string; task: Task }[] = [];
    setTasksByDate((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const iso of dayISOs) {
        const existing = next[iso] || [];
        const missing = recurringDefs.filter(
          (def) => !existing.some((t) => t.defId === def.id),
        );
        if (missing.length) {
          changed = true;
          const newTasks = missing.map(
            (def): Task => ({
              id: uid(),
              defId: def.id,
              category: def.category,
              topicId: def.topicId,
              title: def.title,
              time: def.time,
              priority: def.priority,
              recurring: true,
              done: false,
              note: '',
            }),
          );
          added.push(...newTasks.map((task) => ({ iso, task })));
          next[iso] = [...existing, ...newTasks];
        }
      }
      return changed ? next : prev;
    });
    if (added.length) {
      supabase.from('tasks').insert(added.map(({ iso, task }) => taskToRow(userId, iso, task)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekStart, recurringDefs, loading]);

  const selectedDate = dayISOs[selectedIdx];
  const tasks = tasksByDate[selectedDate] || [];
  const hasTasks = tasks.length > 0;
  const doneCount = tasks.filter((t) => t.done).length;
  const dayPct = hasTasks ? Math.round((doneCount / tasks.length) * 100) : 0;
  const isTodaySelected = selectedDate === todayISO;
  const selectedDaySummary = hasTasks
    ? `${doneCount} of ${tasks.length} done · ${dayPct}%`
    : isTodaySelected
      ? 'Nothing planned yet — add your first activity.'
      : 'A quiet day — nothing scheduled.';

  const boardGroups = GROUPS_DEF.map((g) => ({
    label: g.label,
    items: tasks
      .filter(g.test)
      .sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'))
      .map((t) =>
        t.recurring && t.defId
          ? { ...t, streak: streakForDef(t.defId, tasksByDate, selectedDate) }
          : t,
      ),
  }));

  function selectDay(idx: number) {
    setSelectedIdx(idx);
    setExpandedId(null);
  }

  function goPrevWeek() {
    setWeekStart((ws) => {
      const [y, m, d] = ws.split('-').map(Number);
      return toISODate(addDays(new Date(y, m - 1, d), -7));
    });
  }

  function goNextWeek() {
    setWeekStart((ws) => {
      const [y, m, d] = ws.split('-').map(Number);
      return toISODate(addDays(new Date(y, m - 1, d), 7));
    });
  }

  function goToday() {
    setWeekStart(toISODate(mondayOf(today)));
    setSelectedIdx((today.getDay() + 6) % 7);
    setExpandedId(null);
  }

  function addCategory(label: string): string | undefined {
    const trimmed = label.trim();
    if (!trimmed) return undefined;
    const cat: Category = { id: uid(), label: trimmed, hue: nextHue(categories.length) };
    setCategories([...categories, cat]);
    supabase
      .from('categories')
      .insert({ id: cat.id, user_id: userId, label: cat.label, hue: cat.hue });
    return cat.id;
  }

  function renameCategory(id: string, label: string) {
    setCategories(categories.map((c) => (c.id === id ? { ...c, label } : c)));
    supabase.from('categories').update({ label }).eq('id', id).eq('user_id', userId);
  }

  function deleteCategory(id: string) {
    if (categories.length <= 1) return;
    const next = categories.filter((c) => c.id !== id);
    setCategories(next);
    if (newCategory === id) setNewCategory(next[0].id);
    supabase.from('categories').delete().eq('id', id).eq('user_id', userId);
  }

  function addTopic(label: string): string | undefined {
    const trimmed = label.trim();
    if (!trimmed) return undefined;
    const topic: StudyTopic = { id: uid(), label: trimmed, notes: '' };
    setTopics([...topics, topic]);
    supabase
      .from('study_topics')
      .insert({ id: topic.id, user_id: userId, label: topic.label, notes: topic.notes });
    return topic.id;
  }

  function renameTopic(id: string, label: string) {
    setTopics(topics.map((t) => (t.id === id ? { ...t, label } : t)));
    supabase.from('study_topics').update({ label }).eq('id', id).eq('user_id', userId);
  }

  function updateTopicNotes(id: string, notes: string) {
    setTopics(topics.map((t) => (t.id === id ? { ...t, notes } : t)));
    supabase.from('study_topics').update({ notes }).eq('id', id).eq('user_id', userId);
  }

  function deleteTopic(id: string) {
    setTopics(topics.filter((t) => t.id !== id));
    if (newTopicId === id) setNewTopicId('');
    supabase.from('study_topics').delete().eq('id', id).eq('user_id', userId);
  }

  function toggleExpand(id: string) {
    setExpandedId((cur) => (cur === id ? null : id));
  }

  function closeDrawer() {
    setExpandedId(null);
  }

  function toggleDone(id: string) {
    let nextDone = false;
    setTasksByDate((prev) => {
      const list = (prev[selectedDate] || []).map((t) => {
        if (t.id !== id) return t;
        nextDone = !t.done;
        return { ...t, done: nextDone };
      });
      return { ...prev, [selectedDate]: list };
    });
    supabase.from('tasks').update({ done: nextDone }).eq('id', id).eq('user_id', userId);
  }

  function updateNote(id: string, val: string) {
    setTasksByDate((prev) => {
      const list = (prev[selectedDate] || []).map((t) =>
        t.id === id ? { ...t, note: val } : t,
      );
      return { ...prev, [selectedDate]: list };
    });
    supabase.from('tasks').update({ note: val }).eq('id', id).eq('user_id', userId);
  }

  function deleteTask(id: string) {
    setTasksByDate((prev) => ({
      ...prev,
      [selectedDate]: (prev[selectedDate] || []).filter((t) => t.id !== id),
    }));
    setExpandedId((cur) => (cur === id ? null : cur));
    supabase.from('tasks').delete().eq('id', id).eq('user_id', userId);
  }

  function addTask() {
    const title = newTitle.trim();
    if (!title) return;
    const topicId =
      newCategory === STUDY_CATEGORY_ID && newTopicId ? newTopicId : undefined;

    if (newRecurring) {
      const def: RecurringDef = {
        id: uid(),
        category: newCategory,
        topicId,
        title,
        time: newTime,
        priority: newPriority,
      };
      setRecurringDefs((defs) => [...defs, def]);
      supabase.from('recurring_defs').insert({
        id: def.id,
        user_id: userId,
        category: def.category,
        topic_id: def.topicId ?? null,
        title: def.title,
        time: def.time,
        priority: def.priority,
      });

      const added: { iso: string; task: Task }[] = [];
      setTasksByDate((prev) => {
        const next = { ...prev };
        for (const iso of dayISOs) {
          const list = next[iso] || [];
          const task: Task = {
            id: uid(),
            defId: def.id,
            category: def.category,
            topicId: def.topicId,
            title: def.title,
            time: def.time,
            priority: def.priority,
            recurring: true,
            done: false,
            note: '',
          };
          added.push({ iso, task });
          next[iso] = [...list, task];
        }
        return next;
      });
      if (added.length) {
        supabase
          .from('tasks')
          .insert(added.map(({ iso, task }) => taskToRow(userId, iso, task)));
      }
    } else {
      const task: Task = {
        id: uid(),
        category: newCategory,
        topicId,
        title,
        time: newTime,
        priority: newPriority,
        recurring: false,
        done: false,
        note: '',
      };
      setTasksByDate((prev) => {
        const list = prev[selectedDate] || [];
        return { ...prev, [selectedDate]: [...list, task] };
      });
      supabase.from('tasks').insert(taskToRow(userId, selectedDate, task));
    }

    setNewTitle('');
    setNewTime('');
    setNewRecurring(false);
    setNewTopicId('');
  }

  const expandedTask = tasks.find((t) => t.id === expandedId) || null;

  return {
    loading,
    today,
    todayISO,
    days,
    dayISOs,
    tasksByDate,
    selectedIdx,
    selectedDate,
    tasks,
    hasTasks,
    doneCount,
    dayPct,
    selectedDaySummary,
    boardGroups,
    expandedTask,
    categories,
    addCategory,
    renameCategory,
    deleteCategory,
    topics,
    addTopic,
    renameTopic,
    updateTopicNotes,
    deleteTopic,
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
    selectDay,
    goPrevWeek,
    goNextWeek,
    goToday,
    toggleExpand,
    closeDrawer,
    toggleDone,
    updateNote,
    deleteTask,
    addTask,
  };
}

export type Dashboard = ReturnType<typeof useDashboard>;
