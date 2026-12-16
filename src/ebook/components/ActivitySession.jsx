import React, { createContext, useContext } from 'react';
import { CircleHelp, X } from 'lucide-react';

// Standalone book workshops retain their existing controls and native timers.
export const ActivitySession = createContext({
  options: {},
  clock: {
    now: () => performance.now(),
    after: (callback, delay) => setTimeout(callback, delay),
    cancel: id => clearTimeout(id),
  },
});
export const useActivitySession = () => useContext(ActivitySession);

export function ActivityHelp() {
  const { help, de } = useActivitySession();
  if (!help) return null;
  const label = de ? 'Hilfe und Pause' : 'Yardım ve duraklat';
  return (
    <button type="button" className="activity-btn game-help" onClick={help} aria-label={label} title={label}>
      <CircleHelp size={20} />
    </button>
  );
}

export function ActivityHeaderActions({ de, onClose, exitLabel }) {
  return <>
    <ActivityHelp />
    {onClose && <button type="button" className="activity-btn activity-exit-btn" onClick={onClose}
      aria-label={exitLabel || (de ? 'Aktivitäten schließen' : 'Kapat')} title={exitLabel}>
      <X size={18} aria-hidden="true" />
      <span className="activity-close-label">{exitLabel || (de ? 'Schließen' : 'Kapat')}</span>
    </button>}
  </>;
}

export function ActivityHeader({ title, titleId, leading, actions }) {
  return <header className="activity-drawer-header">
    <div className="activity-brand">
      {leading}
      <div><h2 id={titleId}>{title}</h2></div>
    </div>
    <div className="activity-header-actions">{actions}</div>
  </header>;
}
