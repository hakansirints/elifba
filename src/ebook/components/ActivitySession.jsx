import React, { createContext, useContext } from 'react';
import { CircleHelp } from 'lucide-react';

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
