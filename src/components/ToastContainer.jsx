import { CheckCircle2, Info, X } from 'lucide-react';
import { useMovieData } from '../context/MovieDataContext';

export default function ToastContainer() {
  const { toasts, dismissToast } = useMovieData();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className="toast-item">
          {toast.type === 'info' ? (
            <Info size={18} color="#F87171" />
          ) : (
            <CheckCircle2 size={18} color="#34D399" />
          )}
          <span style={{ flex: 1 }}>{toast.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94A3B8',
              cursor: 'pointer',
              padding: 2,
              display: 'flex',
            }}
            aria-label="Dismiss notification"
          >
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}
