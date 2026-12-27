import { useState } from 'react';
import type { FC, FormEvent } from 'react';
import type { User } from '@supabase/supabase-js';
import { BellRing, BookOpen, Check, UserRound } from 'lucide-react';
import { motion } from 'framer-motion';
import { supabase } from '../../lib/supabase';
import { useStore } from '../../store';
import { requestNotificationPermission } from '../../utils/notifications';

interface Props {
  user: User;
  onComplete: (user: User) => void;
  onToast: (message: string, type: 'success' | 'error' | 'info' | 'warning') => void;
}

const FirstRunOnboarding: FC<Props> = ({ user, onComplete, onToast }) => {
  const settings = useStore(state => state.settings);
  const updateSettings = useStore(state => state.updateSettings);
  const [name, setName] = useState(String(user.user_metadata.full_name ?? ''));
  const [institution, setInstitution] = useState(String(user.user_metadata.institution ?? ''));
  const [permission, setPermission] = useState<NotificationPermission | 'default'>(() =>
    'Notification' in window ? Notification.permission : 'denied'
  );
  const [saving, setSaving] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');

  const handleNotificationPermission = async () => {
    const result = await requestNotificationPermission();
    setPermission(result);
    setNotificationMessage(
      result === 'granted'
        ? 'Browser reminders are enabled.'
        : result === 'denied'
          ? 'Notifications are blocked in your browser. You can enable them later in browser settings.'
          : 'Notifications are not available in this browser.'
    );

    if (result === 'granted') {
      updateSettings({
        notifications: { ...settings.notifications, enabled: true, permission: result },
      });
    } else {
      updateSettings({
        notifications: { ...settings.notifications, permission: result },
      });
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const displayName = name.trim();
    if (!displayName) return;
    if (!supabase) {
      onToast('Supabase is unavailable. Please refresh and try again.', 'error');
      return;
    }

    setSaving(true);
    try {
      const { data, error } = await supabase.auth.updateUser({
        data: {
          full_name: displayName,
          institution: institution.trim() || null,
          profile_completed: true,
        },
      });
      if (error) throw error;

      const initials = displayName
        .split(/\s+/)
        .slice(0, 2)
        .map(part => part[0]?.toUpperCase() ?? '')
        .join('');
      updateSettings({
        userName: displayName,
        avatarInitials: initials,
      });

      onComplete(data.user);
      onToast('Your profile is ready.', 'success');
    } catch (error) {
      onToast(error instanceof Error ? error.message : 'Could not save your profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" style={{ zIndex: 120 }}>
      <motion.section
        role="dialog"
        aria-modal="true"
        aria-labelledby="first-run-title"
        className="modal glass onboarding-modal"
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
      >
        <div className="onboarding-mark"><UserRound size={22} /></div>
        <div className="onboarding-eyebrow">A quick start</div>
        <h2 id="first-run-title">Make this workspace yours</h2>
        <p className="onboarding-copy">
          Your name is required. The rest is optional and can be changed later.
        </p>

        <form onSubmit={handleSubmit} className="onboarding-form">
          <div className="form-group">
            <label className="label" htmlFor="onboarding-name">Your name <span aria-hidden="true">*</span></label>
            <input
              id="onboarding-name"
              className="input"
              value={name}
              onChange={event => setName(event.target.value)}
              placeholder="How should we address you?"
              autoComplete="name"
              maxLength={80}
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label className="label" htmlFor="onboarding-institution">School or institution <span className="onboarding-optional">Optional</span></label>
            <input
              id="onboarding-institution"
              className="input"
              value={institution}
              onChange={event => setInstitution(event.target.value)}
              placeholder="Add your school or college"
              autoComplete="organization"
              maxLength={100}
            />
          </div>

          <div className="onboarding-permission">
            <div className="onboarding-permission-icon"><BellRing size={17} /></div>
            <div className="onboarding-permission-copy">
              <strong>Browser reminders</strong>
              <span>Optional. You choose whether to allow them.</span>
              {notificationMessage && <span role="status">{notificationMessage}</span>}
            </div>
            {permission === 'granted' ? (
              <span className="onboarding-permission-enabled"><Check size={15} /> Enabled</span>
            ) : (
              <button type="button" className="btn btn-glass btn-sm" onClick={handleNotificationPermission}>
                Enable
              </button>
            )}
          </div>

          <button type="submit" className="btn btn-primary onboarding-submit" disabled={saving || !name.trim()}>
            {saving ? 'Saving profile...' : 'Continue to planner'}
            {!saving && <BookOpen size={16} />}
          </button>
        </form>
      </motion.section>
    </div>
  );
};

export default FirstRunOnboarding;
