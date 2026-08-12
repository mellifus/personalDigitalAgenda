import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { toISODate, mondayOf } from './date';
import { useDashboard } from './useDashboard';
import { supabase } from './lib/supabaseClient';
import { Auth } from './components/Auth';
import { DayStrip } from './components/DayStrip';
import { TaskToolbar } from './components/TaskToolbar';
import { BoardView } from './components/BoardView';
import { WeekOverview } from './components/WeekOverview';

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setCheckingSession(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  if (checkingSession) return null;
  if (!session) return <Auth />;

  return <Dashboard userId={session.user.id} />;
}

function Dashboard({ userId }: { userId: string }) {
  const d = useDashboard(userId);
  const isCurrentWeek = toISODate(mondayOf(d.today)) === toISODate(d.days[0]);
  const [view, setView] = useState<'day' | 'week'>('day');

  if (d.loading) return null;

  return (
    <div style={{ minHeight: '100vh', padding: '40px 44px', boxSizing: 'border-box' }}>
      <div style={{ maxWidth: 1160, margin: '0 auto' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            marginBottom: 20,
            gap: 12,
          }}
        >
          <div>
            <div style={{ font: '600 22px/1.2 system-ui', color: 'oklch(94% 0.006 80)' }}>
              Plan tomorrow
            </div>
            <div style={{ font: '13px/1.5 system-ui', color: 'oklch(62% 0.01 80)', marginTop: 4 }}>
              Gym, family, Project X, job search, study — one place for the day's activities.
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              border: '1px solid oklch(32% 0.006 80)',
              borderRadius: 8,
              overflow: 'hidden',
              flex: 'none',
            }}
          >
            {(['day', 'week'] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                style={{
                  border: 'none',
                  padding: '7px 16px',
                  font: '12px system-ui',
                  textTransform: 'capitalize',
                  cursor: 'pointer',
                  background: view === v ? 'oklch(30% 0.006 80)' : 'oklch(21% 0.006 80)',
                  color: view === v ? 'oklch(94% 0.006 80)' : 'oklch(62% 0.01 80)',
                  fontWeight: view === v ? 600 : 400,
                }}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        <div
          style={{
            background: 'oklch(21% 0.006 80)',
            border: '1px solid oklch(30% 0.006 80)',
            borderRadius: 16,
            boxShadow: '0 1px 3px rgba(0,0,0,.3)',
            overflow: 'hidden',
            color: 'oklch(90% 0.006 80)',
          }}
        >
          <DayStrip
            days={d.days}
            dayISOs={d.dayISOs}
            tasksByDate={d.tasksByDate}
            selectedIdx={d.selectedIdx}
            todayISO={d.todayISO}
            isCurrentWeek={isCurrentWeek}
            selectedDaySummary={d.selectedDaySummary}
            onSelect={d.selectDay}
            onPrevWeek={d.goPrevWeek}
            onNextWeek={d.goNextWeek}
            onToday={d.goToday}
          />

          <TaskToolbar
            categories={d.categories}
            onAddCategory={d.addCategory}
            onRenameCategory={d.renameCategory}
            onDeleteCategory={d.deleteCategory}
            topics={d.topics}
            onAddTopic={d.addTopic}
            onRenameTopic={d.renameTopic}
            onUpdateTopicNotes={d.updateTopicNotes}
            onDeleteTopic={d.deleteTopic}
            newTitle={d.newTitle}
            setNewTitle={d.setNewTitle}
            newTime={d.newTime}
            setNewTime={d.setNewTime}
            newCategory={d.newCategory}
            setNewCategory={d.setNewCategory}
            newPriority={d.newPriority}
            setNewPriority={d.setNewPriority}
            newRecurring={d.newRecurring}
            setNewRecurring={d.setNewRecurring}
            newTopicId={d.newTopicId}
            setNewTopicId={d.setNewTopicId}
            addTask={d.addTask}
          />

          {view === 'day' ? (
            <BoardView
              hasTasks={d.hasTasks}
              boardGroups={d.boardGroups}
              categories={d.categories}
              topics={d.topics}
              expandedTask={d.expandedTask}
              onExpand={d.toggleExpand}
              onToggleDone={d.toggleDone}
              onDelete={d.deleteTask}
              onCloseDrawer={d.closeDrawer}
              onNoteChange={d.updateNote}
            />
          ) : (
            <WeekOverview
              days={d.days}
              dayISOs={d.dayISOs}
              tasksByDate={d.tasksByDate}
              categories={d.categories}
              todayISO={d.todayISO}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
