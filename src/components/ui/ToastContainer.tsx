import type { FC } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, Info, AlertTriangle, X } from 'lucide-react';
import type { Toast } from '../../hooks/useToast';

const ICONS = {
  success: <CheckCircle size={16} color="var(--success)" />,
  error:   <XCircle size={16} color="var(--danger)" />,
  info:    <Info size={16} color="var(--info)" />,
  warning: <AlertTriangle size={16} color="var(--warning)" />,
};

interface Props {
  toasts: Toast[];
  removeToast: (id: string) => void;
}

const ToastContainer: FC<Props> = ({ toasts, removeToast }) => (
  <div className="toast-container">
    <AnimatePresence>
      {toasts.map(t => (
        <motion.div
          key={t.id}
          className="toast"
          initial={{ opacity: 0, x: 80, scale: 0.95 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 80, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        >
          {ICONS[t.type]}
          <span style={{ flex: 1, fontSize: 13, color: 'var(--text-primary)', fontWeight: 500 }}>
            {t.message}
          </span>
          <button className="btn btn-icon btn-ghost btn-sm" onClick={() => removeToast(t.id)}>
            <X size={14} />
          </button>
        </motion.div>
      ))}
    </AnimatePresence>
  </div>
);

export default ToastContainer;
