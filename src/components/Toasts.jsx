import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';

const ICONS = {
  success: CheckCircle2,
  warning: AlertTriangle,
  error: XCircle,
  info: Info,
};

export default function Toasts({ toasts, onDismiss }) {
  if (!toasts.length) return null;
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((toast) => {
        const Icon = ICONS[toast.kind] || Info;
        return (
          <div className={`toast ${toast.kind || 'info'}`} key={toast.id}>
            <Icon className="toast-icon" />
            <div className="toast-body">
              <div className="toast-title">{toast.title}</div>
              {toast.message ? <div className="toast-msg">{toast.message}</div> : null}
              {toast.actions?.length ? (
                <div className="toast-actions">
                  {toast.actions.map((action) => (
                    <button
                      key={action.label}
                      type="button"
                      onClick={() => {
                        action.run?.();
                        onDismiss(toast.id);
                      }}
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            <button
              type="button"
              className="toast-close"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
