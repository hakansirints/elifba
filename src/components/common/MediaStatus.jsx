import React, { useSyncExternalStore } from 'react';
import { Square, RotateCcw, Play, Pause } from 'lucide-react';
import {
  subscribeAudio,
  getAudioSnapshot,
  stopCurrentAudio,
  playAudioFile,
  toggleCurrentAudio,
  seekCurrentAudio,
} from '../../utils/audioPlayer';

function formatTime(seconds) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

export default function MediaStatus({ lang }) {
  const state = useSyncExternalStore(subscribeAudio, getAudioSnapshot);
  if (state.status === 'idle') return null;
  if (state.presentation === 'quiet' && state.status !== 'error') return null;

  const de = lang === 'de';
  const failed = state.status === 'error';
  const loading = state.status === 'loading';
  const paused = state.status === 'paused';
  const duration = Number.isFinite(state.duration) ? Math.max(0, state.duration) : 0;
  const time = Math.max(0, Math.min(duration, state.currentTime || 0));
  const timestamp = `${formatTime(time)} / ${duration ? formatTime(duration) : '–:––'}`;
  const label = failed
    ? (de ? 'Audio konnte nicht gestartet werden.' : 'Ses başlatılamadı.')
    : state.label || (de ? 'Originalaufnahme' : 'Kaynak kayıt');
  const action = failed
    ? (de ? 'Erneut versuchen' : 'Tekrar dene')
    : paused ? (de ? 'Fortsetzen' : 'Devam et') : (de ? 'Pausieren' : 'Duraklat');
  const stop = de ? 'Stoppen' : 'Durdur';

  return (
    <aside
      className="media-status"
      aria-label={de ? 'Audiowiedergabe' : 'Ses oynatma'}
    >
      <button
        type="button"
        disabled={loading}
        aria-label={action}
        title={action}
        onClick={failed ? () => playAudioFile(state.url, {
          label: state.label, speed: state.speed, presentation: state.presentation,
          anchor: state.anchor, video: state.video,
        }) : toggleCurrentAudio}
      >
        {failed ? <RotateCcw size={16} /> : paused || loading ? <Play size={16} /> : <Pause size={16} />}
      </button>
      <div className="media-status-details">
        <span className="media-status-label" role="status" title={label}>{label}</span>
        {!failed && (
          <div className="media-status-timeline">
            <input
              type="range"
              min={0}
              max={duration || 1}
              step="0.1"
              value={time}
              disabled={!duration}
              style={{ '--media-played': `${duration ? time / duration * 100 : 0}%` }}
              aria-label={de ? 'Wiedergabeposition' : 'Kayıtta ilerle'}
              aria-valuetext={timestamp}
              onChange={event => seekCurrentAudio(Number(event.currentTarget.value))}
            />
            <time>{timestamp}</time>
          </div>
        )}
      </div>
      <button type="button" onClick={stopCurrentAudio} aria-label={stop} title={stop}>
        <Square size={15} />
      </button>
    </aside>
  );
}
