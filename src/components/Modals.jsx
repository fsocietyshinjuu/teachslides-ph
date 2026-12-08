import React from 'react';
import { ExternalLink, GitBranch } from 'lucide-react';
import BrandMark from './Brand.jsx';

export function ConfirmDialog({ title, message, confirmLabel = 'Confirm', danger, onConfirm, onCancel }) {
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onCancel()}>
      <div className="modal-card" role="dialog" aria-modal="true" aria-label={title}>
        <h2>{title}</h2>
        <p>{message}</p>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function AboutDialog({ appInfo, onClose, onOpenExternal }) {
  const version = appInfo?.version || '1.0.0';
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal-card wide" role="dialog" aria-modal="true" aria-label="About TeachSlides PH">
        <div className="about-brand">
          <BrandMark />
          <div>
            <h2>TeachSlides PH</h2>
            <p>AI-powered lesson presentations for Philippine secondary schools.</p>
          </div>
        </div>
        <div className="about-grid">
          <span>Version</span>
          <strong>{version}</strong>
          <span>Electron</span>
          <strong>{appInfo?.electron || '—'}</strong>
          <span>Chromium</span>
          <strong>{appInfo?.chrome || '—'}</strong>
          <span>Platform</span>
          <strong>
            {appInfo?.platform || 'win32'} · {appInfo?.arch || 'x64'}
          </strong>
          <span>License</span>
          <strong>MIT</strong>
        </div>
        <div className="about-note">
          Made for teachers who want a strong first draft without giving up control. Lessons are saved as
          local JSON files, and exported decks are standard .pptx or .pdf files you can edit and share.
        </div>
        <div className="about-grid" style={{ marginTop: 14 }}>
          <span>Data folder</span>
          <strong style={{ wordBreak: 'break-all', fontSize: 10.5 }}>{appInfo?.dataDir || '—'}</strong>
        </div>
        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => onOpenExternal('https://github.com/fsocietyshinjuu/teachslides-ph')}
          >
            <GitBranch /> GitHub
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => onOpenExternal('https://github.com/fsocietyshinjuu/teachslides-ph/issues')}
          >
            <ExternalLink /> Report an issue
          </button>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
