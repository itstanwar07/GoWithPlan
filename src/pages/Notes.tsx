import { useState } from 'react';
import type { FC } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, Pin, Search, FileText } from 'lucide-react';
import { useStore } from '../store';
import type { Note } from '../types';
import Modal from '../components/ui/Modal';

interface Props { onToast: (msg: string, type: 'success'|'error'|'info'|'warning') => void; }

const NOTE_COLORS = ['#fdfbd4','#f3e2c2','#e7c7a2','#d9ae84','#c58c5b','#a96a3f','#713600'];

const NoteCard: FC<{ note: Note; onSelect: (note: Note) => void }> = ({ note, onSelect }) => (
  <motion.div
    layout
    whileHover={{ y: -3, boxShadow: 'var(--glass-shadow-lg)' }}
    style={{
      padding: 16, borderRadius: 14,
      background: note.color !== '#ffffff' ? note.color : 'var(--glass-bg)',
      border: '1px solid var(--glass-border)',
      backdropFilter: 'var(--glass-blur)',
      WebkitBackdropFilter: 'var(--glass-blur)',
      display: 'flex', flexDirection: 'column', gap: 8,
      cursor: 'pointer',
      boxShadow: 'var(--glass-shadow)',
      transition: 'all 0.2s ease',
    }}
    onClick={() => onSelect(note)}
  >
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
      <div style={{ fontSize: 14, fontWeight: 700, color: '#38240d', flex: 1, lineHeight: 1.3 }}>
        {note.title || 'Untitled Note'}
      </div>
      {note.pinned && <Pin size={13} color="#c05800" fill="#c05800" />}
    </div>
    {note.content && (
      <p style={{
        fontSize: 12, color: 'rgba(56, 36, 13, 0.78)', lineHeight: 1.5,
        display: '-webkit-box', WebkitLineClamp: 4,
        WebkitBoxOrient: 'vertical', overflow: 'hidden', whiteSpace: 'pre-line'
      }}>
        {note.content}
      </p>
    )}
    {note.tags.length > 0 && (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
        {note.tags.map(tag => (
          <span key={tag} style={{ fontSize: 10, background: 'rgba(113,54,0,0.08)', borderRadius: 4, padding: '2px 6px', color: 'rgba(56,36,13,0.78)', fontWeight: 500 }}>
            #{tag}
          </span>
        ))}
      </div>
    )}
    <div style={{ fontSize: 10, color: 'rgba(56, 36, 13, 0.58)', marginTop: 'auto', paddingTop: 6 }}>
      {new Date(note.updatedAt).toLocaleDateString()}
    </div>
  </motion.div>
);

const NoteForm: FC<{
  initial?: Note;
  onSave: (n: Omit<Note,'id'|'createdAt'|'updatedAt'>) => void;
  onDelete?: () => void;
}> = ({ initial, onSave, onDelete }) => {
  const [f, setF] = useState({
    title: initial?.title || '',
    content: initial?.content || '',
    color: initial?.color || '#fdfbd4',
    tags: initial?.tags?.join(', ') || '',
    pinned: initial?.pinned || false,
  });
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <input className="input" placeholder="Note title..." value={f.title}
        onChange={e => setF(x => ({ ...x, title: e.target.value }))} autoFocus />
      <textarea className="textarea" placeholder="Write your note, formulas, meeting takeaways..." value={f.content}
        onChange={e => setF(x => ({ ...x, content: e.target.value }))} rows={6} />
      <input className="input" placeholder="Tags (comma separated, e.g. GATE, OS, priority)" value={f.tags}
        onChange={e => setF(x => ({ ...x, tags: e.target.value }))} />
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <span style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>Color:</span>
        {NOTE_COLORS.map(c => (
          <button key={c} type="button"
            style={{
              width: 24, height: 24, borderRadius: 6,
              background: c, border: `2px solid ${f.color === c ? '#c05800' : 'rgba(113,54,0,0.22)'}`,
              cursor: 'pointer',
            }}
            onClick={() => setF(x => ({ ...x, color: c }))} />
        ))}
      </div>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>
        <input type="checkbox" checked={f.pinned} onChange={e => setF(x => ({ ...x, pinned: e.target.checked }))} />
        Pin note to top of workspace
      </label>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between', marginTop: 6 }}>
        {onDelete && (
          <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} onClick={onDelete}>
            <Trash2 size={13} /> Delete Note
          </button>
        )}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <button className="btn btn-primary" onClick={() => onSave({
            title: f.title.trim(), content: f.content.trim(), color: f.color,
            tags: f.tags ? f.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
            pinned: f.pinned,
          })}>
            Save Note
          </button>
        </div>
      </div>
    </div>
  );
};

const Notes: FC<Props> = ({ onToast }) => {
  const notes = useStore(s => s.notes);
  const addNote = useStore(s => s.addNote);
  const updateNote = useStore(s => s.updateNote);
  const deleteNote = useStore(s => s.deleteNote);
  const [showAdd, setShowAdd] = useState(false);
  const [editNote, setEditNote] = useState<Note | null>(null);
  const [search, setSearch] = useState('');

  const filtered = notes.filter(n =>
    n.title.toLowerCase().includes(search.toLowerCase()) ||
    n.content.toLowerCase().includes(search.toLowerCase())
  );
  const pinned = filtered.filter(n => n.pinned);
  const others = filtered.filter(n => !n.pinned);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ color: 'var(--text-primary)' }}>Notes & Study Summaries</h2>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Quick reference guides, key formulas, revision lists, and college notes.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flex: 1, maxWidth: 420 }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
            <input className="input" style={{ paddingLeft: 32, fontSize: 13 }} placeholder="Search notes..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)}>
            <Plus size={14} /> New Note
          </button>
        </div>
      </div>

      {notes.length === 0 && !search ? (
        <div className="empty-state glass">
          <FileText size={40} color="var(--border-strong)" />
          <h4>No notes created yet</h4>
          <p style={{ fontSize: 13 }}>Capture your thoughts, ideas, formulas, and important cheat sheets.</p>
          <button className="btn btn-primary" onClick={() => setShowAdd(true)}><Plus size={15} /> Create First Note</button>
        </div>
      ) : (
        <>
          {pinned.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: 11, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>
                Pinned notes
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}>
                {pinned.map(n => <NoteCard key={n.id} note={n} onSelect={setEditNote} />)}
              </div>
            </div>
          )}
          {others.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: pinned.length ? 10 : 0 }}>
              {pinned.length > 0 && (
                <div style={{ fontSize: 11, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>
                  Workspace Notes
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}>
                {others.map(n => <NoteCard key={n.id} note={n} onSelect={setEditNote} />)}
              </div>
            </div>
          )}
        </>
      )}

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="New Note">
        <NoteForm
          onSave={(data) => { addNote(data); setShowAdd(false); onToast('Note created!', 'success'); }}
        />
      </Modal>

      <Modal open={!!editNote} onClose={() => setEditNote(null)} title="Edit Note">
        {editNote && (
          <NoteForm
            initial={editNote}
            onSave={(data) => { updateNote(editNote.id, data); setEditNote(null); onToast('Note saved!', 'success'); }}
            onDelete={() => { deleteNote(editNote.id); setEditNote(null); onToast('Note removed', 'info'); }}
          />
        )}
      </Modal>
    </div>
  );
};

export default Notes;
