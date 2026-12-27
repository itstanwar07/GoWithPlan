import { useState } from 'react';
import type { FC } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpenText,
  Check,
  CheckCircle2,
  Compass,
  Layers3,
  LockKeyhole,
  Sparkles,
  Target,
  Workflow,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { LandingFeature } from './landingFeatures';
import { landingFeatures } from './landingFeatures';

interface PublicInfoPagesProps {
  pathname: string;
  onTryFeature: (feature: LandingFeature) => void;
  onSignUp: () => void;
}

const pageMotion = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35, ease: 'easeOut' as const },
};

const FeatureDirectory: FC = () => (
  <motion.section className="landing-subpage" {...pageMotion}>
    <Link className="landing-back-link" to="/"><ArrowLeft size={14} /> Back to home</Link>
    <div className="landing-subpage-heading">
      <div className="landing-eyebrow"><Layers3 size={14} /> The GoWithPlan toolkit</div>
      <h1>One workspace.<br /><span>Eight useful tools.</span></h1>
      <p>Explore what each area does, how it fits your day, and where to go when you’re ready to try it.</p>
    </div>
    <div className="landing-detail-grid">
      {landingFeatures.map((feature, index) => {
        const Icon = feature.Icon;
        return (
          <motion.div
            key={feature.slug}
            className="landing-detail-card-wrap"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: index * 0.035 }}
            whileHover={{ y: -4 }}
          >
            <Link to={`/features/${feature.slug}`} className="landing-feature-card landing-detail-card">
              <span className="landing-feature-icon" style={{ color: feature.accent }}>
                <Icon size={20} />
              </span>
              <span className="landing-feature-title">{feature.title}</span>
              <span className="landing-feature-summary">{feature.summary}</span>
              <span className="landing-feature-bottom"><span>Explore this tool</span><ArrowRight size={15} /></span>
            </Link>
          </motion.div>
        );
      })}
    </div>
    <div className="landing-subpage-cta">
      <div><strong>Want to see it in action?</strong><span>Preview a feature, then create an account when you’re ready to use the workspace.</span></div>
      <Link to="/" className="btn btn-glass">See the live preview <ArrowRight size={15} /></Link>
    </div>
  </motion.section>
);

const FeatureDetail: FC<{ feature: LandingFeature; onTry: () => void }> = ({ feature, onTry }) => {
  const Icon = feature.Icon;
  return (
    <motion.section className="landing-subpage landing-feature-detail" {...pageMotion}>
      <Link className="landing-back-link" to="/features"><ArrowLeft size={14} /> All features</Link>
      <div className="landing-feature-detail-hero">
        <div className="landing-feature-detail-copy">
          <div className="landing-eyebrow"><Icon size={14} /> {feature.screen}</div>
          <h1>{feature.title}<br /><span>made more manageable.</span></h1>
          <p>{feature.introduction}</p>
          <div className="landing-detail-actions">
            <motion.button type="button" className="btn btn-primary landing-main-cta" onClick={onTry} whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
              Try a feature preview <ArrowRight size={16} />
            </motion.button>
            <Link to="/how-it-works" className="landing-secondary-cta">See how it fits together <ArrowRight size={14} /></Link>
          </div>
        </div>
        <div className="landing-feature-detail-art" style={{ '--feature-accent': feature.accent } as React.CSSProperties}>
          <div className="landing-art-orbit landing-art-orbit-outer" />
          <div className="landing-art-orbit landing-art-orbit-inner" />
          <div className="landing-art-icon"><Icon size={36} /></div>
          <span className="landing-art-label">{feature.screen}</span>
          <span className="landing-art-check"><CheckCircle2 size={16} /> Part of your workspace</span>
        </div>
      </div>

      <div className="landing-capability-layout">
        <div>
          <div className="landing-eyebrow">WHAT YOU CAN DO</div>
          <h2>Built around the real workflow.</h2>
        </div>
        <div className="landing-capability-list">
          {feature.capabilities.map((capability, index) => (
            <motion.div
              className="landing-capability"
              key={capability}
              initial={{ opacity: 0, x: 12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.24, delay: index * 0.04 }}
            >
              <span><Check size={14} /></span><p>{capability}</p>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="landing-detail-workflow">
        <div className="landing-workflow-icon"><Workflow size={19} /></div>
        <div>
          <div className="landing-eyebrow">HOW IT FITS YOUR FLOW</div>
          <p>{feature.workflow}</p>
        </div>
      </div>

      <div className="landing-related">
        <div><div className="landing-eyebrow">CONNECTED TO</div><h2>Keep the momentum going.</h2></div>
        <div className="landing-related-links">
          {feature.related.map(slug => {
            const related = landingFeatures.find(item => item.slug === slug);
            return related ? <Link key={slug} to={`/features/${slug}`}>{related.title}<ArrowRight size={14} /></Link> : null;
          })}
        </div>
      </div>
    </motion.section>
  );
};

const workflowSteps = [
  {
    number: '01',
    title: 'Capture what matters',
    screen: 'My Day · My Week',
    text: 'Add tasks, choose dates and priorities, and turn a broad to-do list into work you can place on your calendar.',
    Icon: Target,
  },
  {
    number: '02',
    title: 'Give goals a structure',
    screen: 'Study Planner · Habits',
    text: 'Organize learning into subjects, chapters, and sessions. Set habits and routines for the actions you want to repeat.',
    Icon: BookOpenText,
  },
  {
    number: '03',
    title: 'Follow through',
    screen: 'Calendar · Attendance',
    text: 'See tasks by date, update them as plans change, and let completed planned work contribute to your attendance record.',
    Icon: CheckCircle2,
  },
  {
    number: '04',
    title: 'Review and adjust',
    screen: 'Analytics · Notes · Weekly Review',
    text: 'Look at completed work and study time, save useful context, and use your review to decide what to plan next.',
    Icon: BarChart3,
  },
];

const projectMap = [
  { input: 'Tasks, dates, priorities', area: 'My Day / My Week', result: 'Plan, schedule, complete, reschedule, or carry work forward.' },
  { input: 'Subjects, topics, focus time', area: 'Study Planner', result: 'Organize study material and record sessions and focus time.' },
  { input: 'Habits and repeated routines', area: 'Habits / My Day', result: 'Set target days and track completion and streaks.' },
  { input: 'Task completion by date', area: 'Attendance / Calendar', result: 'Review present or missed days and inspect the activity calendar.' },
  { input: 'Recorded planner activity', area: 'Analytics / Weekly Review', result: 'Review completion, study hours, categories, and weekly goals.' },
  { input: 'Ideas and reference material', area: 'Notes', result: 'Save, color, tag, and pin information in the workspace.' },
];

const HowItWorksPage: FC = () => (
  <motion.section className="landing-subpage" {...pageMotion}>
    <Link className="landing-back-link" to="/"><ArrowLeft size={14} /> Back to home</Link>
    <div className="landing-subpage-heading">
      <div className="landing-eyebrow"><Workflow size={14} /> From intention to review</div>
      <h1>How it works,<br /><span>from first task to next plan.</span></h1>
      <p>GoWithPlan connects the screens you already use into one practical loop. Here’s how information moves through the project.</p>
    </div>

    <div className="landing-process-grid">
      {workflowSteps.map(({ number, title, screen, text, Icon }, index) => (
        <motion.article
          className="landing-process-card"
          key={number}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.28, delay: index * 0.06 }}
          whileHover={{ y: -4 }}
        >
          <div className="landing-process-top"><span>{number}</span><Icon size={18} /></div>
          <h2>{title}</h2>
          <span className="landing-screen-tag">{screen}</span>
          <p>{text}</p>
        </motion.article>
      ))}
    </div>

    <div className="landing-project-map">
      <div className="landing-map-heading">
        <div className="landing-eyebrow"><Compass size={14} /> PROJECT FEATURE MAP</div>
        <h2>Where your information goes.</h2>
        <p>Each view is focused on a different step, while using the same workspace data.</p>
      </div>
      <div className="landing-map-table" role="table" aria-label="GoWithPlan project feature mapping">
        <div className="landing-map-row landing-map-header" role="row">
          <span role="columnheader">You add or do</span><span role="columnheader">Project area</span><span role="columnheader">What it supports</span>
        </div>
        {projectMap.map(row => (
          <div className="landing-map-row" role="row" key={row.area}>
            <span role="cell">{row.input}</span><strong role="cell">{row.area}</strong><span role="cell">{row.result}</span>
          </div>
        ))}
      </div>
    </div>

    <div className="landing-sync-note">
      <span><LockKeyhole size={17} /></span>
      <p><strong>One workspace, connected views.</strong> Planner data is persisted in the app’s workspace state. When account sync is configured, signed-in workspace snapshots are synchronized through Supabase.</p>
    </div>

    <div className="landing-subpage-cta">
      <div><strong>Ready to make a plan?</strong><span>Start with the daily view, then explore the rest as your routine grows.</span></div>
      <Link to="/" className="btn btn-primary">Explore GoWithPlan <ArrowRight size={15} /></Link>
    </div>
  </motion.section>
);

const whyOptions = [
  {
    id: 'organize',
    label: 'Get organized',
    title: 'See the whole plan without juggling tools.',
    copy: 'Tasks, dates, routines, study sessions, and notes share one workspace, so you can move between planning and follow-through without losing context.',
    areas: ['My Day', 'My Week', 'Calendar', 'Notes'],
  },
  {
    id: 'focus',
    label: 'Stay focused',
    title: 'Make the next step easier to start.',
    copy: 'Break learning into subjects and topics, reserve focus time, and build repeatable routines around the work you want to do.',
    areas: ['Study Planner', 'Focus timer', 'Habits', 'Routines'],
  },
  {
    id: 'improve',
    label: 'Notice progress',
    title: 'Use your own activity to plan what comes next.',
    copy: 'Review completion, study time, attendance, and weekly goals to spot what is going well and decide what to adjust.',
    areas: ['Attendance', 'Analytics', 'Weekly Review', 'Goals'],
  },
];

const WhyPage: FC<{ onSignUp: () => void }> = ({ onSignUp }) => {
  const [selectedId, setSelectedId] = useState(whyOptions[0].id);
  const selected = whyOptions.find(option => option.id === selectedId) ?? whyOptions[0];

  return (
    <motion.section className="landing-subpage" {...pageMotion}>
      <Link className="landing-back-link" to="/"><ArrowLeft size={14} /> Back to home</Link>
      <div className="landing-subpage-heading">
        <div className="landing-eyebrow"><Sparkles size={14} /> A workspace that connects the pieces</div>
        <h1>Why GoWithPlan?<br /><span>Make progress feel practical.</span></h1>
        <p>Planning is more useful when it connects to what you actually do. GoWithPlan keeps daily action, learning, routines, and reflection close together.</p>
      </div>

      <div className="landing-why-panel">
        <div className="landing-why-choices" role="tablist" aria-label="Choose what you want help with">
          {whyOptions.map(option => (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={selectedId === option.id}
              className={selectedId === option.id ? 'active' : ''}
              onClick={() => setSelectedId(option.id)}
            >
              {option.label}<ArrowRight size={14} />
            </button>
          ))}
        </div>
        <motion.div
          className="landing-why-result"
          key={selected.id}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.22 }}
        >
          <div className="landing-why-result-icon"><Sparkles size={19} /></div>
          <h2>{selected.title}</h2>
          <p>{selected.copy}</p>
          <div className="landing-why-tags">{selected.areas.map(area => <span key={area}>{area}</span>)}</div>
        </motion.div>
      </div>

      <div className="landing-why-values">
        <article><span><Layers3 size={18} /></span><h3>Connected planning</h3><p>Tasks, goals, sessions, habits, and notes live in the same workspace rather than separate workflows.</p></article>
        <article><span><Target size={18} /></span><h3>Flexible structure</h3><p>Move between day, week, and calendar views to match the way you think about your time.</p></article>
        <article><span><BarChart3 size={18} /></span><h3>Useful reflection</h3><p>Use your recorded activity to review completion, focus time, and consistency without guessing.</p></article>
      </div>

      <div className="landing-subpage-cta">
        <div><strong>Try the workspace when you’re ready.</strong><span>Create an account to use the planner and keep your own progress.</span></div>
        <button type="button" className="btn btn-primary" onClick={onSignUp}>Get started <ArrowRight size={15} /></button>
      </div>
    </motion.section>
  );
};

const NotFoundPage: FC = () => (
  <motion.section className="landing-subpage landing-not-found" {...pageMotion}>
    <div className="landing-feature-detail-art">
      <div className="landing-art-icon"><Layers3 size={36} /></div>
    </div>
    <div className="landing-eyebrow">PAGE NOT FOUND</div>
    <h1>Let’s get you back on track.</h1>
    <p>That page isn’t part of GoWithPlan’s public guide.</p>
    <Link to="/" className="btn btn-primary">Go to home <ArrowRight size={15} /></Link>
  </motion.section>
);

const PublicInfoPages: FC<PublicInfoPagesProps> = ({ pathname, onTryFeature, onSignUp }) => {
  if (pathname === '/features') return <FeatureDirectory />;
  if (pathname === '/how-it-works') return <HowItWorksPage />;
  if (pathname === '/why-gowithplan') return <WhyPage onSignUp={onSignUp} />;

  const feature = landingFeatures.find(item => pathname === `/features/${item.slug}`);
  return feature
    ? <FeatureDetail feature={feature} onTry={() => onTryFeature(feature)} />
    : <NotFoundPage />;
};

export default PublicInfoPages;
