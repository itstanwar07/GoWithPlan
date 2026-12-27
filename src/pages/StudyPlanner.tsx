import { useState, useEffect, useRef } from 'react';
import type { FC } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Play, Pause, RotateCcw, BookOpen, ChevronDown, ChevronUp,
  Trash2, Clock, Coffee, Maximize2, Minimize2, CheckSquare, Square, X
} from 'lucide-react';
import { useStore } from '../store';
import { todayStr, formatDuration } from '../utils/date';
import CircularProgress from '../components/ui/CircularProgress';
import Modal from '../components/ui/Modal';
import { v4 as uuid } from 'uuid';

type TimerMode = 'idle' | 'work' | 'short-break' | 'long-break';

interface Props { onToast: (msg: string, type: 'success'|'error'|'info'|'warning') => void; }

const StudyPlanner: FC<Props> = ({ onToast }) => {
  const subjects = useStore(s => s.subjects);
  const studySessions = useStore(s => s.studySessions);
  const addSubject = useStore(s => s.addSubject);
  const deleteSubject = useStore(s => s.deleteSubject);
  const addChapter = useStore(s => s.addChapter);
  const deleteChapter = useStore(s => s.deleteChapter);
  const addTopic = useStore(s => s.addTopic);
  const toggleTopic = useStore(s => s.toggleTopic);
  const deleteTopic = useStore(s => s.deleteTopic);
  const addStudySession = useStore(s => s.addStudySession);
  const completeStudySession = useStore(s => s.completeStudySession);
  const pomodoroConfig = useStore(s => s.settings.pomodoroConfig);
  const addXP = useStore(s => s.addXP);

  const [showAddSubject, setShowAddSubject] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(subjects[0]?.id || null);
  const [subjectForm, setSubjectForm] = useState({ name: '', color: '#713600', targetHoursPerWeek: 4 });
  const [expandedSubject, setExpandedSubject] = useState<string | null>(subjects[0]?.id || null);

  // Chapter and topic inline state
  const [newChapterName, setNewChapterName] = useState('');
  const [addingChapterFor, setAddingChapterFor] = useState<string | null>(null);
  const [newTopicName, setNewTopicName] = useState('');
  const [addingTopicForChapter, setAddingTopicForChapter] = useState<string | null>(null);

  // Pomodoro & Focus Timer
  const [timerMode, setTimerMode] = useState<TimerMode>('idle');
  const [timeLeft, setTimeLeft] = useState(pomodoroConfig.workMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [pomoCycle, setPomoCycle] = useState(0);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionStart, setSessionStart] = useState<number | null>(null);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const today = todayStr();

  const getModeSeconds = (mode: TimerMode) => {
    switch (mode) {
      case 'work':        return pomodoroConfig.workMinutes * 60;
      case 'short-break': return pomodoroConfig.shortBreakMinutes * 60;
      case 'long-break':  return pomodoroConfig.longBreakMinutes * 60;
      default:            return pomodoroConfig.workMinutes * 60;
    }
  };

  const handleTimerComplete = () => {
    setIsRunning(false);
    if (timerMode === 'work' && sessionId) {
      const mins = pomodoroConfig.workMinutes;
      completeStudySession(sessionId, mins);
      addXP(50);
      onToast(`Pomodoro complete! +${mins}min logged`, 'success');
      const newCycle = pomoCycle + 1;
      setPomoCycle(newCycle);
      if (newCycle % pomodoroConfig.cyclesBeforeLongBreak === 0) {
        setTimerMode('long-break');
        setTimeLeft(pomodoroConfig.longBreakMinutes * 60);
      } else {
        setTimerMode('short-break');
        setTimeLeft(pomodoroConfig.shortBreakMinutes * 60);
      }
    } else if (timerMode !== 'work') {
      setTimerMode('work');
      setTimeLeft(pomodoroConfig.workMinutes * 60);
      onToast('Break over! Ready for the next focus sprint?', 'info');
    }
  };

  const handleTimerCompleteRef = useRef(handleTimerComplete);
  useEffect(() => {
    handleTimerCompleteRef.current = handleTimerComplete;
  }, [handleTimerComplete]);

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            clearInterval(intervalRef.current!);
            handleTimerCompleteRef.current();
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isRunning, timeLeft]);

  const startTimer = (subjectId: string, pomodoro: boolean) => {
    const id = uuid();
    addStudySession({
      subjectId,
      date: today,
      plannedMinutes: pomodoro ? pomodoroConfig.workMinutes : 60,
      actualMinutes: 0,
      mode: pomodoro ? 'pomodoro' : 'normal',
    });
    setSessionId(id);
    setSessionStart(Date.now());
    setTimerMode('work');
    setTimeLeft(pomodoro ? getModeSeconds('work') : 60 * 60);
    setIsRunning(true);
  };

  const stopTimer = () => {
    setIsRunning(false);
    if (sessionId && sessionStart) {
      const mins = Math.max(1, Math.round((Date.now() - sessionStart) / 60000));
      completeStudySession(sessionId, mins);
      onToast(`Session recorded: ${formatDuration(mins)} focused time`, 'success');
    }
    setTimerMode('idle');
    setTimeLeft(pomodoroConfig.workMinutes * 60);
    setSessionId(null);
    setSessionStart(null);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const totalSecs = getModeSeconds(timerMode === 'idle' ? 'work' : timerMode);
  const timerPct = timerMode === 'idle' ? 0 : ((totalSecs - timeLeft) / totalSecs) * 100;

  const COLORS = ['#713600','#c05800','#9c6842','#617443','#c07a20','#80502f','#df8b43'];

  const getWeekStudy = (subjectId: string) => {
    const weekStart = (() => {
      const d = new Date();
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1);
      return new Date(d.setDate(diff)).toISOString().slice(0, 10);
    })();
    return studySessions
      .filter(s => s.subjectId === subjectId && s.date >= weekStart)
      .reduce((sum, s) => sum + (s.actualMinutes || 0), 0);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ color: 'var(--text-primary)' }}>Study Planner & Focus Mode</h2>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Track syllabus chapters, record actual study hours, and run distraction-free Pomodoro sprints.
          </p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowAddSubject(true)}>
          <Plus size={14} /> Add Subject
        </button>
      </div>

      {/* Focus Timer Card / Fullscreen Focus Mode */}
      <div className="glass" style={{
        padding: isFocusMode ? '48px 24px' : '28px',
        textAlign: 'center',
        position: isFocusMode ? 'fixed' : 'relative',
        inset: isFocusMode ? 0 : undefined,
        zIndex: isFocusMode ? 9999 : undefined,
        borderRadius: isFocusMode ? 0 : 18,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        {/* Focus Mode expand button */}
        <button
          className="btn btn-icon btn-ghost btn-sm"
          style={{ position: 'absolute', top: 16, right: 16 }}
          onClick={() => setIsFocusMode(!isFocusMode)}
          title={isFocusMode ? 'Exit Distraction-Free Focus Mode' : 'Enter Distraction-Free Focus Mode'}
        >
          {isFocusMode ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
        </button>

        <span className="badge badge-primary" style={{ marginBottom: 8, fontSize: 11 }}>
          {timerMode === 'idle' ? 'Ready to focus' : timerMode === 'work' ? 'Focus sprint' : timerMode === 'short-break' ? 'Short break' : 'Long rest'}
        </span>

        <h3 style={{ color: 'var(--text-primary)', marginBottom: 4 }}>
          {selectedSubject
            ? subjects.find(s => s.id === selectedSubject)?.name || 'Study Session'
            : 'Select a subject below to begin'}
        </h3>
        <p style={{ fontSize: 12, color: 'var(--text-tertiary)', marginBottom: 20 }}>
          {timerMode === 'work' ? `Cycle ${pomoCycle + 1} · Distraction-free study` : 'Planned study duration vs actual recorded minutes'}
        </p>

        {/* Circular Progress Timer */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 22 }}>
          <CircularProgress
            value={timerPct}
            size={isFocusMode ? 220 : 170}
            strokeWidth={9}
            color={timerMode === 'work' ? 'var(--primary)' : timerMode === 'idle' ? 'var(--border)' : 'var(--success)'}
          >
            <div>
              <div style={{
                fontSize: isFocusMode ? 48 : 38,
                fontWeight: 300,
                letterSpacing: '-0.02em',
                fontVariantNumeric: 'tabular-nums',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-mono)'
              }}>
                {formatTime(timeLeft)}
              </div>
              {timerMode !== 'idle' && (
                <div style={{ fontSize: 11, color: 'var(--text-tertiary)', textAlign: 'center', fontWeight: 600 }}>
                  Cycle {pomoCycle + 1}
                </div>
              )}
            </div>
          </CircularProgress>
        </div>

        {/* Timer Controls */}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          {timerMode === 'idle' ? (
            <>
              <button
                className="btn btn-primary"
                disabled={!selectedSubject}
                onClick={() => selectedSubject && startTimer(selectedSubject, true)}
              >
                <Play size={15} /> Pomodoro Sprint ({pomodoroConfig.workMinutes}m)
              </button>
              <button
                className="btn btn-glass"
                disabled={!selectedSubject}
                onClick={() => selectedSubject && startTimer(selectedSubject, false)}
              >
                <Clock size={15} /> Free Focus Session (60m)
              </button>
            </>
          ) : (
            <>
              <button className="btn btn-primary" onClick={() => setIsRunning(!isRunning)}>
                {isRunning ? <Pause size={15} /> : <Play size={15} />}
                {isRunning ? 'Pause' : 'Resume'}
              </button>
              <button className="btn btn-ghost" onClick={stopTimer}>
                <RotateCcw size={15} /> Finish & Record
              </button>
            </>
          )}
        </div>

        {timerMode !== 'idle' && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 14 }}>
            {(['short-break', 'long-break'] as TimerMode[]).map(m => (
              <button key={m} className="btn btn-ghost btn-sm"
                onClick={() => {
                  setTimerMode(m);
                  setTimeLeft(getModeSeconds(m));
                  setIsRunning(false);
                }}>
                {m === 'short-break' ? <Coffee size={12} /> : <Coffee size={12} />}
                {m === 'short-break' ? 'Take short break (5m)' : 'Take long break (15m)'}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Subject Syllabus & Chapter Breakdown */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h4 style={{ color: 'var(--text-primary)' }}>Subjects & Chapter Syllabi</h4>

        {subjects.length === 0 ? (
          <div className="empty-state glass">
            <BookOpen size={40} color="var(--border-strong)" />
            <h4>No subjects configured</h4>
            <p style={{ fontSize: 13 }}>Add your syllabus subjects to track chapter topics and study hours.</p>
            <button className="btn btn-primary" onClick={() => setShowAddSubject(true)}>
              <Plus size={15} /> Add Subject
            </button>
          </div>
        ) : subjects.map(sub => {
          const weekMins = getWeekStudy(sub.id);
          const weekPct = sub.targetHoursPerWeek === 0 ? 0 : Math.min(100, (weekMins / (sub.targetHoursPerWeek * 60)) * 100);
          const isSelected = selectedSubject === sub.id;
          const isExpanded = expandedSubject === sub.id;

          const allTopics = sub.chapters.flatMap(c => c.topics);
          const completedTopicsCount = allTopics.filter(t => t.completed).length;
          const syllabusPct = allTopics.length === 0 ? 0 : Math.round((completedTopicsCount / allTopics.length) * 100);

          return (
            <motion.div key={sub.id} layout className="glass" style={{
              border: isSelected ? `2px solid ${sub.color}` : '1px solid var(--glass-border)',
              borderRadius: 14,
              overflow: 'hidden',
            }}>
              <div style={{ padding: '16px 20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                  <div style={{
                    width: 42, height: 42, borderRadius: 12,
                    background: `${sub.color}20`,
                    border: `2px solid ${sub.color}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 18, flexShrink: 0,
                  }}>
                    <BookOpen size={18} color={sub.color} />
                  </div>

                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>{sub.name}</span>
                      {isSelected && <span className="badge badge-primary">Active for Timer</span>}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 8 }}>
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-tertiary)', marginBottom: 3 }}>
                          <span>Weekly Study Target</span>
                          <span>{formatDuration(weekMins)} / {sub.targetHoursPerWeek}h</span>
                        </div>
                        <div className="progress-bar" style={{ height: 4 }}>
                          <div className="progress-fill" style={{ width: `${weekPct}%`, background: sub.color }} />
                        </div>
                      </div>

                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-tertiary)', marginBottom: 3 }}>
                          <span>Syllabus Coverage</span>
                          <span>{completedTopicsCount}/{allTopics.length} topics ({syllabusPct}%)</span>
                        </div>
                        <div className="progress-bar" style={{ height: 4 }}>
                          <div className="progress-fill" style={{ width: `${syllabusPct}%`, background: 'var(--success)' }} />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <button
                      className={`btn btn-sm ${isSelected ? 'btn-primary' : 'btn-glass'}`}
                      onClick={() => setSelectedSubject(isSelected ? null : sub.id)}
                    >
                      {isSelected ? <><CheckSquare size={13} /> Active</> : 'Select'}
                    </button>
                    <button
                      className="btn btn-icon btn-ghost btn-sm"
                      onClick={() => setExpandedSubject(isExpanded ? null : sub.id)}
                      title={isExpanded ? 'Hide chapters' : 'Show chapters'}
                    >
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                    <button
                      className="btn btn-icon btn-ghost btn-sm"
                      style={{ color: 'var(--danger)' }}
                      onClick={() => { deleteSubject(sub.id); onToast('Subject removed', 'info'); }}
                      title="Delete subject"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Expanded Syllabus Breakdown */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    style={{ overflow: 'hidden', borderTop: '1px solid var(--border)', padding: '16px 20px', background: 'var(--bg-secondary)' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                      <span style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-tertiary)' }}>
                        Chapters & Topics
                      </span>
                      <button
                        className="btn btn-ghost btn-sm"
                        style={{ fontSize: 11 }}
                        onClick={() => setAddingChapterFor(sub.id)}
                      >
                        <Plus size={12} /> Add Chapter
                      </button>
                    </div>

                    {/* Inline Add Chapter Form */}
                    {addingChapterFor === sub.id && (
                      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                        <input
                          className="input"
                          style={{ fontSize: 12 }}
                          placeholder="Chapter name..."
                          value={newChapterName}
                          onChange={e => setNewChapterName(e.target.value)}
                        />
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            if (newChapterName.trim()) {
                              addChapter(sub.id, newChapterName.trim());
                              setNewChapterName('');
                              setAddingChapterFor(null);
                              onToast('Chapter added!', 'success');
                            }
                          }}
                        >
                          Save
                        </button>
                        <button className="btn btn-ghost btn-sm" onClick={() => setAddingChapterFor(null)}>Cancel</button>
                      </div>
                    )}

                    {sub.chapters.length === 0 ? (
                      <p style={{ fontSize: 12, color: 'var(--text-tertiary)', fontStyle: 'italic' }}>
                        No chapters yet. Click "+ Add Chapter" to create your syllabus roadmap.
                      </p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {sub.chapters.map(ch => (
                          <div key={ch.id} style={{
                            padding: '10px 14px', background: 'var(--glass-bg)',
                            borderRadius: 10, border: '1px solid var(--border)'
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
                                {ch.name}
                              </span>
                              <div style={{ display: 'flex', gap: 4 }}>
                                <button
                                  className="btn btn-ghost btn-sm"
                                  style={{ fontSize: 10, padding: '2px 6px' }}
                                  onClick={() => setAddingTopicForChapter(ch.id)}
                                >
                                  + Topic
                                </button>
                                <button
                                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)', padding: '0 4px' }}
                                  onClick={() => deleteChapter(sub.id, ch.id)}
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            </div>

                            {/* Inline Add Topic Form */}
                            {addingTopicForChapter === ch.id && (
                              <div style={{ display: 'flex', gap: 6, marginBottom: 8, marginTop: 4 }}>
                                <input
                                  className="input"
                                  style={{ fontSize: 11, padding: '4px 8px' }}
                                  placeholder="Topic name..."
                                  value={newTopicName}
                                  onChange={e => setNewTopicName(e.target.value)}
                                />
                                <button
                                  className="btn btn-primary btn-sm"
                                  style={{ fontSize: 11 }}
                                  onClick={() => {
                                    if (newTopicName.trim()) {
                                      addTopic(sub.id, ch.id, newTopicName.trim());
                                      setNewTopicName('');
                                      setAddingTopicForChapter(null);
                                      onToast('Topic added!', 'success');
                                    }
                                  }}
                                >
                                  Add
                                </button>
                                <button className="btn btn-ghost btn-sm" style={{ fontSize: 11 }} onClick={() => setAddingTopicForChapter(null)} aria-label="Cancel adding topic"><X size={13} /></button>
                              </div>
                            )}

                            {/* Topics List */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                              {ch.topics.map(t => (
                                <div key={t.id} style={{
                                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                  padding: '4px 6px', borderRadius: 6, background: t.completed ? 'var(--success-light)' : 'transparent',
                                  fontSize: 12
                                }}>
                                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', flex: 1 }}>
                                    <button
                                      type="button"
                                      onClick={() => toggleTopic(sub.id, ch.id, t.id)}
                                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', color: t.completed ? 'var(--success)' : 'var(--text-tertiary)' }}
                                    >
                                      {t.completed ? <CheckSquare size={14} /> : <Square size={14} />}
                                    </button>
                                    <span style={{
                                      textDecoration: t.completed ? 'line-through' : 'none',
                                      color: t.completed ? 'var(--text-tertiary)' : 'var(--text-primary)',
                                      fontWeight: 500,
                                    }}>
                                      {t.name}
                                    </span>
                                  </label>
                                  <button
                                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)' }}
                                    onClick={() => deleteTopic(sub.id, ch.id, t.id)}
                                  >
                                    <Trash2 size={11} />
                                  </button>
                                </div>
                              ))}
                              {ch.topics.length === 0 && (
                                <span style={{ fontSize: 11, color: 'var(--text-tertiary)', fontStyle: 'italic' }}>
                                  No topics in this chapter yet.
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* Add Subject Modal */}
      <Modal open={showAddSubject} onClose={() => setShowAddSubject(false)} title="Add Study Subject">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="label">Subject Name</label>
            <input className="input" value={subjectForm.name}
              onChange={e => setSubjectForm(f => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Operating Systems, GATE Discrete Math, Java DSA" />
          </div>
          <div className="form-group">
            <label className="label">Weekly Study Target (Hours)</label>
            <input className="input" type="number" min={1} max={40} value={subjectForm.targetHoursPerWeek}
              onChange={e => setSubjectForm(f => ({ ...f, targetHoursPerWeek: Number(e.target.value) }))} />
          </div>
          <div className="form-group">
            <label className="label">Theme Color</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {COLORS.map(c => (
                <button key={c} onClick={() => setSubjectForm(f => ({ ...f, color: c }))}
                  style={{
                    width: 30, height: 30, borderRadius: '50%', background: c, border: 'none', cursor: 'pointer',
                    outline: subjectForm.color === c ? '3px solid var(--text-primary)' : '3px solid transparent',
                    outlineOffset: 2,
                  }} />
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 10 }}>
            <button className="btn btn-ghost" onClick={() => setShowAddSubject(false)}>Cancel</button>
            <button className="btn btn-primary"
              onClick={() => {
                if (!subjectForm.name.trim()) return;
                addSubject({ name: subjectForm.name.trim(), color: subjectForm.color, targetHoursPerWeek: subjectForm.targetHoursPerWeek, chapters: [] });
                setShowAddSubject(false);
                setSubjectForm({ name: '', color: '#713600', targetHoursPerWeek: 4 });
                onToast('Subject created with chapter planner!', 'success');
              }}>
              Create Subject
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default StudyPlanner;
