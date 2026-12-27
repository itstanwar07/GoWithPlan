import { useEffect, useRef, useState } from 'react';
import type { FC, FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { User } from '@supabase/supabase-js';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  BookOpenText,
  CalendarRange,
  Check,
  CheckCircle2,
  Clock3,
  Flame,
  LockKeyhole,
  NotebookPen,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import PublicInfoPages from './PublicInfoPages';
import type { LandingFeature } from './landingFeatures';
import { landingFeatures } from './landingFeatures';

type MessageType = 'success' | 'error' | 'info' | 'warning';
type PreviewRange = 'today' | 'week';

type PreviewTask = {
  id: string;
  title: string;
  detail: string;
  Icon: typeof BookOpenText;
};

interface IntroPageProps {
  onToast: (msg: string, type: MessageType) => void;
  onAuthenticated: (user: User) => void;
}

const workflow = [
  { number: '01', title: 'Make a plan', text: 'Capture priorities and give them a realistic place in your day.' },
  { number: '02', title: 'Show up', text: 'Work through your plan, one focus block or habit at a time.' },
  { number: '03', title: 'See your progress', text: 'Review what you did and use that insight to plan your next step.' },
];

const previewTasks: Record<PreviewRange, PreviewTask[]> = {
  today: [
    { id: 'today-notes', title: 'Review lecture notes', detail: 'Study · 9:00 AM', Icon: BookOpenText },
    { id: 'today-focus', title: 'Focus session', detail: 'Biology · 30 minutes', Icon: Clock3 },
    { id: 'today-walk', title: 'Take a short walk', detail: 'Personal · Anytime', Icon: Target },
  ],
  week: [
    { id: 'week-review', title: 'Plan the week', detail: 'Planning · Monday', Icon: CalendarRange },
    { id: 'week-chapters', title: 'Finish two chapters', detail: 'Study · Wednesday', Icon: BookOpenText },
    { id: 'week-routine', title: 'Keep your routine', detail: 'Habit · Every day', Icon: Flame },
  ],
};

const IntroPage: FC<IntroPageProps> = ({ onToast, onAuthenticated }) => {
  const reduceMotion = useReducedMotion();
  const { pathname: currentPath } = useLocation();
  const navigate = useNavigate();
  const pathname = currentPath.replace(/\/+$/, '') || '/';
  const activeNavigation = pathname.startsWith('/features')
    ? 'features'
    : pathname === '/how-it-works'
      ? 'how-it-works'
      : pathname === '/why-gowithplan'
        ? 'why-gowithplan'
        : '';
  const previousPath = useRef(pathname);
  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    document.getElementById('landing-main')?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [pathname]);

  const [mode, setMode] = useState<'signin' | 'signup'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [previewAttempts, setPreviewAttempts] = useState(0);
  const [selectedFeature, setSelectedFeature] = useState<LandingFeature | null>(null);
  const [authMessage, setAuthMessage] = useState<{ text: string; type: MessageType } | null>(null);
  const [previewRange, setPreviewRange] = useState<PreviewRange>('today');
  const [completedPreviewTasks, setCompletedPreviewTasks] = useState<Record<string, boolean>>({
    'today-notes': true,
    'week-review': true,
  });
  const visiblePreviewTasks = previewTasks[previewRange];
  const completedCount = visiblePreviewTasks.filter(task => completedPreviewTasks[task.id]).length;
  const progressPercent = Math.round((completedCount / visiblePreviewTasks.length) * 100);
  const activePreviewTask = visiblePreviewTasks.find(task => !completedPreviewTasks[task.id])?.id;

  const togglePreviewTask = (taskId: string) => {
    setCompletedPreviewTasks(tasks => ({ ...tasks, [taskId]: !tasks[taskId] }));
  };

  const showAuthMessage = (text: string, type: MessageType) => {
    setAuthMessage({ text, type });
    onToast(text, type);
  };

  const openAuth = (nextMode: 'signin' | 'signup' = 'signup') => {
    setSelectedFeature(null);
    setMode(nextMode);
    setAuthMessage(null);
    setShowAuth(true);
  };

  const handleFeaturePreview = (feature: LandingFeature) => {
    if (previewAttempts >= 2) {
      openAuth('signup');
      return;
    }

    setPreviewAttempts(attempts => attempts + 1);
    setSelectedFeature(feature);
  };

  const handleAuth = async (event: FormEvent) => {
    event.preventDefault();

    if (!supabase) {
      showAuthMessage('Add your Supabase URL and anon key to enable account access.', 'warning');
      return;
    }

    if (!email.trim() || !password.trim()) {
      showAuthMessage('Enter your email and password to continue.', 'warning');
      return;
    }

    setLoading(true);
    setAuthMessage(null);

    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password: password.trim() });
        if (error) throw error;
        if (data.session) {
          navigate('/', { replace: true });
          onAuthenticated(data.session.user);
          showAuthMessage('Account created. Your dashboard is ready.', 'success');
        } else {
          showAuthMessage('Account created. Check your email and confirm the address before signing in.', 'info');
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: password.trim() });
        if (error) throw error;
        if (!data.session) throw new Error('Sign-in succeeded without an active session. Please try again.');
        navigate('/', { replace: true });
        onAuthenticated(data.session.user);
        showAuthMessage('Welcome back. Your dashboard is ready.', 'success');
      }

      setEmail('');
      setPassword('');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Authentication failed.';
      showAuthMessage(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="landing-page" id="home">
      <div className="app-bg" aria-hidden="true">
        <div className="app-bg-orb app-bg-orb-1" />
        <div className="app-bg-orb app-bg-orb-2" />
        <div className="app-bg-orb app-bg-orb-3" />
      </div>

      <header className="landing-nav">
        <div className="landing-nav-inner">
          <Link className="landing-brand" to="/" aria-label="GoWithPlan home">
            <img src="/gowithplan-mark.png" alt="" />
            <span>GoWithPlan</span>
          </Link>
          <nav className="landing-links" aria-label="Main navigation">
            <Link to="/features" className={activeNavigation === 'features' ? 'active' : ''} aria-current={activeNavigation === 'features' ? 'page' : undefined}>Features</Link>
            <Link to="/how-it-works" className={activeNavigation === 'how-it-works' ? 'active' : ''} aria-current={activeNavigation === 'how-it-works' ? 'page' : undefined}>How it works</Link>
            <Link to="/why-gowithplan" className={activeNavigation === 'why-gowithplan' ? 'active' : ''} aria-current={activeNavigation === 'why-gowithplan' ? 'page' : undefined}>Why GoWithPlan</Link>
          </nav>
          <div className="landing-nav-actions">
            <motion.button type="button" className="btn btn-ghost" onClick={() => openAuth('signin')} whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }}>Sign in</motion.button>
            <motion.button type="button" className="btn btn-primary" onClick={() => openAuth('signup')} whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }}>
              Get started <ArrowRight size={15} />
            </motion.button>
          </div>
        </div>
      </header>

      <main className="landing-content" id="landing-main" tabIndex={-1}>
        {pathname === '/' ? (
          <>
        <section className="landing-hero">
          <motion.div
            className="landing-hero-copy"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
          >
            <div className="landing-eyebrow"><Sparkles size={14} /> A little more clarity, every day</div>
            <h1>Make a plan.<br /><span>Make it happen.</span></h1>
            <p className="landing-lead">
              GoWithPlan brings your daily tasks, study plans, habits, attendance, and notes together —
              so you can spend less time figuring out what’s next and more time moving forward.
            </p>
            <div className="landing-hero-actions">
              <motion.button type="button" className="btn btn-primary landing-main-cta" onClick={() => openAuth('signup')} whileHover={{ y: -3, scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                Start planning <ArrowRight size={17} />
              </motion.button>
              <Link className="landing-secondary-cta" to="/features">
                Explore features <ArrowDown size={15} />
              </Link>
            </div>
            <div className="landing-proof">
              <span><Check size={14} /> Daily & weekly planning</span>
              <span><Check size={14} /> Your own private workspace</span>
            </div>
          </motion.div>

          <motion.div
            className="landing-preview-wrap"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.08, ease: 'easeOut' }}
          >
            <div className="landing-preview-glow" aria-hidden="true" />
            <div className="landing-preview">
              <div className="landing-preview-top">
                <div>
                  <span className="landing-preview-kicker">YOUR DAY, IN VIEW</span>
                  <h2>A calmer kind of productive.</h2>
                </div>
                <motion.div
                  className="landing-preview-mark"
                  animate={reduceMotion ? undefined : { rotate: [0, 7, -5, 0], scale: [1, 1.06, 1] }}
                  transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <Target size={19} />
                </motion.div>
              </div>
              <div className="landing-preview-date">
                <span>{previewRange === 'today' ? 'Today’s focus' : 'Your week'}</span>
                <span className="landing-live"><span /> Ready when you are</span>
              </div>
              <div className="landing-range-tabs" role="tablist" aria-label="Preview planning range">
                <button type="button" role="tab" aria-selected={previewRange === 'today'} className={previewRange === 'today' ? 'active' : ''} onClick={() => setPreviewRange('today')}>Today</button>
                <button type="button" role="tab" aria-selected={previewRange === 'week'} className={previewRange === 'week' ? 'active' : ''} onClick={() => setPreviewRange('week')}>This week</button>
              </div>
              <div className="landing-preview-progress">
                <div className="landing-progress-label"><span>{previewRange === 'today' ? 'Daily' : 'Weekly'} progress</span><strong>{completedCount} of {visiblePreviewTasks.length}</strong></div>
                <div className="progress-bar">
                  <motion.div className="progress-fill" animate={{ width: `${progressPercent}%` }} transition={{ duration: reduceMotion ? 0 : 0.45, ease: 'easeOut' }} />
                </div>
              </div>
              <div className="landing-sample-list">
                <AnimatePresence mode="popLayout" initial={false}>
                  {visiblePreviewTasks.map((task, index) => {
                    const isComplete = Boolean(completedPreviewTasks[task.id]);
                    const TaskIcon = task.Icon;
                    return (
                      <motion.button
                        key={task.id}
                        type="button"
                        className={`landing-sample-item${isComplete ? ' landing-sample-done' : ''}${task.id === activePreviewTask ? ' landing-sample-active' : ''}`}
                        aria-label={`${isComplete ? 'Mark incomplete' : 'Mark complete'}: ${task.title}`}
                        aria-pressed={isComplete}
                        onClick={() => togglePreviewTask(task.id)}
                        initial={reduceMotion ? false : { opacity: 0, x: 14 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={reduceMotion ? undefined : { opacity: 0, x: -10 }}
                        transition={{ duration: 0.22, delay: reduceMotion ? 0 : index * 0.06 }}
                        whileHover={reduceMotion ? undefined : { x: 3 }}
                        whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                      >
                        <span className="landing-sample-check">
                          <AnimatePresence mode="wait" initial={false}>
                            <motion.span
                              key={isComplete ? 'complete' : 'pending'}
                              initial={reduceMotion ? false : { scale: 0.4, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={reduceMotion ? undefined : { scale: 0.4, opacity: 0 }}
                              transition={{ duration: 0.16 }}
                            >
                              {isComplete ? <Check size={13} /> : <TaskIcon size={13} />}
                            </motion.span>
                          </AnimatePresence>
                        </span>
                        <span><strong>{task.title}</strong><small>{task.detail}</small></span>
                        {isComplete ? <CheckCircle2 size={17} /> : <span className="landing-sample-pending" />}
                      </motion.button>
                    );
                  })}
                </AnimatePresence>
              </div>
              <button
                type="button"
                className="landing-preview-action"
                onClick={() => handleFeaturePreview(landingFeatures[0])}
              >
                Preview daily planning <ArrowRight size={15} />
              </button>
                <div className="landing-preview-foot"><LockKeyhole size={13} /> A personal space for your plans and progress</div>
              </div>
              <motion.div
                className="landing-float-note"
                animate={reduceMotion ? undefined : { y: [0, -5, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              >
                <span><Flame size={15} /></span><div><strong>Small steps count</strong><small>Build your own momentum</small></div>
              </motion.div>
          </motion.div>
        </section>

        <motion.section
          className="landing-feature-section"
          id="features"
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: reduceMotion ? 0 : 0.45 }}
        >
          <div className="landing-section-heading">
            <div>
              <div className="landing-eyebrow">ONE WORKSPACE, MORE MOMENTUM</div>
              <h2>Everything you need to keep moving.</h2>
            </div>
            <p>Open a detailed guide to each tool, then try a preview before creating an account.</p>
          </div>
          <div className="landing-feature-grid">
            {landingFeatures.map((feature, index) => {
              const { title, summary, useCase, Icon, accent, slug } = feature;
              return (
              <motion.div
                key={slug}
                className="landing-feature-card-motion"
                initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                whileHover={reduceMotion ? undefined : { y: -5, scale: 1.015 }}
                whileTap={reduceMotion ? undefined : { scale: 0.975 }}
                transition={{ duration: reduceMotion ? 0 : 0.22, delay: reduceMotion ? 0 : index * 0.045 }}
              >
                <Link to={`/features/${slug}`} className="landing-feature-card">
                  <span className="landing-feature-icon" style={{ color: accent, background: `color-mix(in srgb, ${accent} 12%, transparent)` }}>
                    <Icon size={20} />
                  </span>
                  <span className="landing-feature-title">{title}</span>
                  <span className="landing-feature-summary">{summary}</span>
                  <span className="landing-feature-bottom">
                    <span>{useCase}</span><ArrowRight size={15} />
                  </span>
                </Link>
              </motion.div>
              );
            })}
          </div>
        </motion.section>

        <motion.section
          className="landing-how-section"
          id="how-it-works"
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: reduceMotion ? 0 : 0.45 }}
        >
          <div className="landing-how-intro">
            <div className="landing-eyebrow">A SIMPLE DAILY RHYTHM</div>
            <h2>Plan with purpose.<br />Progress at your pace.</h2>
            <p>No complicated setup. Start with what matters today and build a rhythm that works for you.</p>
          </div>
          <div className="landing-steps">
            {workflow.map(({ number, title, text }) => (
              <motion.div className="landing-step" key={number} whileHover={reduceMotion ? undefined : { x: 5 }}>
                <span className="landing-step-number">{number}</span>
                <div><h3>{title}</h3><p>{text}</p></div>
                {number !== '03' && <ArrowRight className="landing-step-arrow" size={18} />}
              </motion.div>
            ))}
          </div>
          <Link className="landing-full-guide-link" to="/how-it-works">
            Explore the full project map <ArrowRight size={14} />
          </Link>
        </motion.section>

        <motion.section
          className="landing-bottom-cta"
          id="home-start"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: reduceMotion ? 0 : 0.4 }}
        >
          <div className="landing-bottom-icon"><NotebookPen size={21} /></div>
          <div>
            <div className="landing-eyebrow">YOUR NEXT STEP STARTS HERE</div>
            <h2>Make room for what matters.</h2>
            <p>Plan your day, keep your goals close, and notice how far small steps can take you.</p>
          </div>
          <motion.button type="button" className="btn btn-primary landing-main-cta" onClick={() => openAuth('signup')} whileHover={{ y: -3, scale: 1.02 }} whileTap={{ scale: 0.97 }}>
            Create your workspace <ArrowRight size={16} />
          </motion.button>
        </motion.section>
          </>
        ) : (
          <PublicInfoPages
            pathname={pathname}
            onTryFeature={handleFeaturePreview}
            onSignUp={() => openAuth('signup')}
          />
        )}

        <footer className="landing-footer">
          <Link className="landing-brand" to="/" aria-label="Back to GoWithPlan home">
            <img src="/gowithplan-mark.png" alt="" /><span>GoWithPlan</span>
          </Link>
          <span>Plan today. Go further tomorrow.</span>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Back to top ↑</button>
        </footer>
      </main>

      {selectedFeature && (
        <div className="landing-modal-backdrop" onMouseDown={event => {
          if (event.target === event.currentTarget) setSelectedFeature(null);
        }}>
          <motion.div
            className="landing-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="feature-preview-title"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
          >
            <button className="landing-dialog-close" type="button" aria-label="Close preview" onClick={() => setSelectedFeature(null)}><X size={18} /></button>
            <span className="landing-dialog-icon"><selectedFeature.Icon size={21} /></span>
            <div className="landing-eyebrow">FEATURE PREVIEW {previewAttempts} OF 2</div>
            <h2 id="feature-preview-title">{selectedFeature.title}</h2>
            <p>{selectedFeature.summary} {selectedFeature.useCase}</p>
            <div className="landing-preview-example">
              <div className="landing-example-check"><Check size={14} /></div>
              <div><strong>A small step, planned your way</strong><span>Set a focus, choose when it fits, then track your progress.</span></div>
            </div>
            {previewAttempts >= 2 ? (
              <div className="landing-unlock-prompt">
                <strong>Enjoying the preview?</strong>
                <span>Create an account or sign in to use all your planning tools and save your progress.</span>
                <button type="button" className="btn btn-primary" onClick={() => openAuth('signup')}>
                  Sign up to unlock <ArrowRight size={15} />
                </button>
              </div>
            ) : (
              <div className="landing-preview-count">You have one more free feature preview before sign-in is needed.</div>
            )}
            <button type="button" className="landing-dialog-secondary" onClick={() => setSelectedFeature(null)}>Keep exploring features</button>
          </motion.div>
        </div>
      )}

      {showAuth && (
        <div className="landing-modal-backdrop" onMouseDown={event => {
          if (event.target === event.currentTarget) setShowAuth(false);
        }}>
          <motion.div
            className="landing-dialog landing-auth-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-dialog-title"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
          >
            <button className="landing-dialog-close" type="button" aria-label="Close sign-in dialog" onClick={() => setShowAuth(false)}><X size={18} /></button>
            <span className="landing-dialog-icon"><LockKeyhole size={20} /></span>
            <div className="landing-eyebrow">{previewAttempts >= 2 ? 'YOUR WORKSPACE IS WAITING' : 'WELCOME TO GOWITHPLAN'}</div>
            <h2 id="auth-dialog-title">{mode === 'signup' ? 'Start with a clear plan.' : 'Welcome back.'}</h2>
            <p>{mode === 'signup' ? 'Create your account to unlock every feature and keep your progress in one place.' : 'Sign in to pick up where you left off.'}</p>

            <div className="landing-auth-tabs" role="tablist" aria-label="Account action">
              <button type="button" role="tab" aria-selected={mode === 'signup'} className={mode === 'signup' ? 'active' : ''} onClick={() => { setMode('signup'); setAuthMessage(null); }}>Create account</button>
              <button type="button" role="tab" aria-selected={mode === 'signin'} className={mode === 'signin' ? 'active' : ''} onClick={() => { setMode('signin'); setAuthMessage(null); }}>Sign in</button>
            </div>
            <form onSubmit={handleAuth} className="landing-auth-form">
              <label className="form-group">
                <span className="label">Email</span>
                <input className="input" type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" required />
              </label>
              <label className="form-group">
                <span className="label">Password</span>
                <input className="input" type="password" value={password} onChange={event => setPassword(event.target.value)} placeholder="Enter your password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} required />
              </label>
              <button className="btn btn-primary landing-auth-submit" type="submit" disabled={loading}>
                {loading ? 'Please wait...' : mode === 'signup' ? 'Create my account' : 'Sign in to my workspace'}
                {!loading && <ArrowRight size={16} />}
              </button>
            </form>
            {authMessage && (
              <div className={`landing-auth-message landing-auth-message-${authMessage.type}`} role={authMessage.type === 'error' ? 'alert' : 'status'} aria-live="polite">
                {authMessage.text}
              </div>
            )}
            <div className="landing-auth-privacy"><LockKeyhole size={14} /> Your plans stay in your personal workspace.</div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default IntroPage;
