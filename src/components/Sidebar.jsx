import React from 'react';
import { LibraryBig, Settings2, Sparkles, ShieldCheck } from 'lucide-react';
import BrandMark from './Brand.jsx';

const NAV = [
  { id: 'create', label: 'Create a deck', icon: Sparkles },
  { id: 'lessons', label: 'My lessons', icon: LibraryBig, count: true },
  { id: 'settings', label: 'Settings', icon: Settings2 },
];

export default function Sidebar({ view, onNavigate, lessonCount, version }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <BrandMark />
        <div>
          <div className="brand-name">
            TeachSlides <span>PH</span>
          </div>
          <div className="brand-sub">AI lesson decks for Filipino classrooms</div>
        </div>
      </div>

      <nav aria-label="Main navigation">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = view === item.id || (view === 'editor' && item.id === 'lessons');
          return (
            <button
              key={item.id}
              type="button"
              className={`nav-btn ${active ? 'active' : ''}`}
              onClick={() => onNavigate(item.id)}
            >
              <Icon />
              <span>{item.label}</span>
              {item.count ? <span className="nav-count">{lessonCount}</span> : null}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-spacer" />

      <div className="sidebar-card">
        <strong>
          <ShieldCheck size={13} /> Private by design
        </strong>
        Your lessons stay on this PC. API keys are stored locally and only sent to the AI provider you choose.
      </div>

      <div className="sidebar-foot">
        <span>TeachSlides PH</span>
        <span>v{version || '1.0.0'}</span>
      </div>
    </aside>
  );
}
