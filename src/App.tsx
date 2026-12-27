import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, CalendarDays, ClipboardList, Home, Settings as SettingsIcon, SunMedium } from 'lucide-react';
import Sidebar, { SIDEBAR_COLLAPSED_WIDTH, SIDEBAR_EXPANDED_WIDTH } from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';
import ToastContainer from './components/ui/ToastContainer';
import FirstRunOnboarding from './components/onboarding/FirstRunOnboarding';
import { useStore } from './store';
import { useTheme } from './hooks/useTheme';
import { useToast } from './hooks/useToast';
import { checkAndFireReminders } from './utils/notifications';
import { supabase } from './lib/supabase';
import { loadUserSnapshot, saveUserSnapshot } from './lib/supabase-data';

// Pages
import IntroPage from './pages/IntroPage';
import Overview from './pages/Overview';
import Dashboard from './pages/Dashboard';
import WeeklyPlanner from './pages/WeeklyPlanner';
import StudyPlanner from './pages/StudyPlanner';
import Attendance from './pages/Attendance';
import Habits from './pages/Habits';
import CalendarPage from './pages/CalendarPage';
import Analytics from './pages/Analytics';
import Notes from './pages/Notes';
import SettingsPage from './pages/Settings';

function App() {
  useTheme();
  const activePage = useStore(s => s.activePage);
  const sidebarOpen = useStore(s => s.sidebarOpen);
  const checkDayTransition = useStore(s => s.checkDayTransition);
  const setActivePage = useStore(s => s.setActivePage);
  const { toasts, addToast, removeToast } = useToast();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(() => {
    if (typeof window !== 'undefined' && localStorage.getItem('planner_guest_mode') === 'true') {
      return true;
    }
    return null;
  });
  const setAuthenticatedUser = (user: User | null) => {
    setAuthUser(user);
    const fullName = user?.user_metadata.full_name;
    if (typeof fullName === 'string' && fullName.trim()) {
      const initials = fullName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(part => part[0]?.toUpperCase() ?? '')
        .join('');
      useStore.getState().updateSettings({ userName: fullName.trim(), avatarInitials: initials });
    }
  };

  const handleSignOut = async () => {
    if (supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) {
        addToast(error.message, 'error');
        return;
      }
    }

    localStorage.removeItem('planner_guest_mode');
    setAuthenticatedUser(null);
    setIsAuthenticated(false);
    addToast('Signed out from workspace.', 'success');
  };

  useEffect(() => {
    checkDayTransition();
  }, [checkDayTransition]);

  useEffect(() => {
    checkAndFireReminders();
    const id = setInterval(checkAndFireReminders, 60_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  useEffect(() => {
    const client = supabase;
    const isGuest = localStorage.getItem('planner_guest_mode') === 'true';

    if (!client) {
      setAuthenticatedUser(null);
      setIsAuthenticated(isGuest);
      return;
    }

    let isMounted = true;

    const syncAuthStatus = async () => {
      try {
        const { data: { session } } = await client.auth.getSession();
        if (!isMounted) return;
        setAuthenticatedUser(session?.user ?? null);
        const currentGuest = localStorage.getItem('planner_guest_mode') === 'true';
        setIsAuthenticated(Boolean(session?.user) || currentGuest);
      } catch {
        if (!isMounted) return;
        setAuthenticatedUser(null);
        const currentGuest = localStorage.getItem('planner_guest_mode') === 'true';
        setIsAuthenticated(currentGuest);
      }
    };

    const hydrateCloudData = async () => {
      try {
        const { data: { session } } = await client.auth.getSession();
        if (!isMounted || !session?.user) return;

        const snapshot = await loadUserSnapshot();
        if (!snapshot || !isMounted) return;

        const current = useStore.getState();
        useStore.setState({
          tasks: snapshot.tasks ?? current.tasks,
          routineBlocks: snapshot.routineBlocks ?? current.routineBlocks,
          subjects: snapshot.subjects ?? current.subjects,
          studySessions: snapshot.studySessions ?? current.studySessions,
          attendanceSubjects: snapshot.attendanceSubjects ?? current.attendanceSubjects,
          attendanceRecords: snapshot.attendanceRecords ?? current.attendanceRecords,
          habits: snapshot.habits ?? current.habits,
          notes: snapshot.notes ?? current.notes,
          weeklyGoals: snapshot.weeklyGoals ?? current.weeklyGoals,
          settings: { ...current.settings, ...(snapshot.settings ?? {}) },
          gamification: snapshot.gamification ?? current.gamification,
        });
      } catch {
        // Fall back gracefully to local store
      }
    };

    void syncAuthStatus();
    void hydrateCloudData();

    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      setAuthenticatedUser(session?.user ?? null);
      const currentGuest = localStorage.getItem('planner_guest_mode') === 'true';
      setIsAuthenticated(Boolean(session?.user) || currentGuest);
      if (session?.user) {
        void hydrateCloudData();
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const client = supabase;
    if (!client) return;

    let timeoutId: number | undefined;
    let isMounted = true;
    let syncFailureLogged = false;

    const syncSnapshotToCloud = async () => {
      if (!isMounted) return;

      const { data: { session } } = await client.auth.getSession();
      if (!session?.user) return;

      const state = useStore.getState();
      try {
        await saveUserSnapshot({
          tasks: state.tasks,
          routineBlocks: state.routineBlocks,
          subjects: state.subjects,
          studySessions: state.studySessions,
          attendanceSubjects: state.attendanceSubjects,
          attendanceRecords: state.attendanceRecords,
          habits: state.habits,
          notes: state.notes,
          weeklyGoals: state.weeklyGoals,
          settings: state.settings,
          gamification: state.gamification,
        });
      } catch (error) {
        if (!syncFailureLogged) {
          console.error('Supabase planner sync failed:', error);
          syncFailureLogged = true;
        }
      }
    };

    const unsubscribe = useStore.subscribe((_state, _prevState) => {
      if (timeoutId) window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        void syncSnapshotToCloud();
      }, 600);
    });

    return () => {
      isMounted = false;
      if (timeoutId) window.clearTimeout(timeoutId);
      unsubscribe();
    };
  }, []);

  if (isAuthenticated === null) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: 'var(--bg-base)', color: 'var(--text-primary)' }}>
        <div className="glass" style={{ padding: '18px 22px', borderRadius: 14 }}>
          Loading workspace...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <IntroPage
          onToast={addToast}
          onAuthenticated={user => {
            setAuthenticatedUser(user);
            setIsAuthenticated(true);
          }}
        />
        <ToastContainer toasts={toasts} removeToast={removeToast} />
      </>
    );
  }

  const renderPage = () => {
    const props = { onToast: addToast };
    switch (activePage) {
      case 'overview':   return <Overview {...props} />;
      case 'my-day':     return <Dashboard {...props} />;
      case 'my-week':    return <WeeklyPlanner {...props} />;
      case 'study':      return <StudyPlanner {...props} />;
      case 'attendance': return <Attendance />;
      case 'habits':     return <Habits {...props} />;
      case 'calendar':   return <CalendarPage {...props} />;
      case 'analytics':  return <Analytics {...props} />;
      case 'notes':      return <Notes {...props} />;
      case 'settings':   return <SettingsPage {...props} onSignOut={handleSignOut} />;
      default:           return <Overview {...props} />;
    }
  };

  const sidebarWidth = isMobile ? 0 : sidebarOpen ? SIDEBAR_EXPANDED_WIDTH : SIDEBAR_COLLAPSED_WIDTH;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', color: 'var(--text-primary)', position: 'relative' }}>

      {/* Background orbs */}
      <div className="app-bg">
        <div className="app-bg-orb app-bg-orb-1" />
        <div className="app-bg-orb app-bg-orb-2" />
        <div className="app-bg-orb app-bg-orb-3" />
      </div>

      {/* Fixed sidebar — desktop only */}
      {!isMobile && (
        <div style={{ position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 50, width: sidebarWidth }}>
          <Sidebar />
        </div>
      )}

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {isMobile && mobileSidebarOpen && (
          <>
            <motion.div
              key="overlay"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileSidebarOpen(false)}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 98, backdropFilter: 'blur(4px)' }}
            />
            <motion.div
              key="mobile-sidebar"
              initial={{ x: -SIDEBAR_EXPANDED_WIDTH }} animate={{ x: 0 }} exit={{ x: -SIDEBAR_EXPANDED_WIDTH }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              style={{ position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 99, width: SIDEBAR_EXPANDED_WIDTH }}
            >
              <Sidebar isMobile onClose={() => setMobileSidebarOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main content area — offset by sidebar width */}
      <div style={{
        marginLeft: sidebarWidth,
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        transition: 'margin-left 0.3s cubic-bezier(0.4,0,0.2,1)',
        position: 'relative',
        zIndex: 1,
      }}>
        {/* Topbar */}
        <div style={{ position: 'sticky', top: 0, zIndex: 40 }}>
          <Topbar onMenuClick={() => setMobileSidebarOpen(true)} onSignOut={handleSignOut} />
        </div>

        {/* Page content */}
        <main style={{ flex: 1, padding: '24px 28px 80px', maxWidth: 1380, width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Mobile bottom nav */}
      {isMobile && (
        <nav style={{
          position: 'fixed', bottom: 0, left: 0, right: 0,
          display: 'flex',
          background: 'var(--glass-bg)',
          backdropFilter: 'var(--glass-blur)',
          WebkitBackdropFilter: 'var(--glass-blur)',
          borderTop: '1px solid var(--border)',
          zIndex: 60,
          padding: '6px 0 10px',
        }}>
          {[
            { id: 'overview',  label: 'Home',   icon: Home },
            { id: 'my-day',    label: 'Today',  icon: SunMedium },
            { id: 'my-week',   label: 'Week',   icon: CalendarDays },
            { id: 'study',     label: 'Study',  icon: BookOpen },
            { id: 'attendance',label: 'Track', icon: ClipboardList },
            { id: 'settings',  label: 'More',   icon: SettingsIcon },
          ].map(item => {
            const Icon = item.icon;
            return (
              <button key={item.id} onClick={() => setActivePage(item.id)}
                style={{
                  flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
                  gap: 2, background: 'none', border: 'none', cursor: 'pointer', padding: '4px 0',
                  color: activePage === item.id ? 'var(--primary)' : 'var(--text-tertiary)',
                }}>
                <Icon size={18} />
                <span style={{ fontSize: 9, fontWeight: activePage === item.id ? 700 : 500, letterSpacing: '0.02em' }}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Toasts */}
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      {authUser && authUser.user_metadata.profile_completed !== true && (
        <FirstRunOnboarding
          user={authUser}
          onComplete={setAuthenticatedUser}
          onToast={addToast}
        />
      )}
    </div>
  );
}

export default App;
