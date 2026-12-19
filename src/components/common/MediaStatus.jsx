import React, { useSyncExternalStore } from 'react';
import { X, RotateCcw, RotateCw, Play, Pause } from 'lucide-react';
import {
  subscribeAudio,
  getAudioSnapshot,
  stopCurrentAudio,
  playAudioFile,
  toggleCurrentAudio,
  seekCurrentAudio,
  skipCurrentAudio,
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
  const close = de ? 'Player schließen' : 'Ses oynatıcıyı kapat';
  const back = de ? '5 Sekunden zurück' : '5 saniye geri';
  const forward = de ? '5 Sekunden vor' : '5 saniye ileri';

  return (
    <aside
      className="media-status"
      aria-label={de ? 'Audiowiedergabe' : 'Ses oynatma'}
    >
      <button type="button" className="media-status-close" onClick={stopCurrentAudio} aria-label={close} title={close}>
        <X size={18} aria-hidden="true" />
      </button>
      <div className="media-status-controls">
        {!failed && (
          <button type="button" className="media-status-skip" disabled={loading || !duration}
            aria-label={back} title={back} onClick={() => skipCurrentAudio(-5)}>
            <RotateCcw size={24} aria-hidden="true" /><span aria-hidden="true">5</span>
          </button>
        )}
        <button type="button" className="media-status-toggle" disabled={loading}
          aria-label={action} title={action}
          onClick={failed ? () => playAudioFile(state.url, {
            label: state.label, speed: state.speed, presentation: state.presentation,
            anchor: state.anchor, video: state.video,
          }) : toggleCurrentAudio}>
          {failed ? <RotateCcw size={14} /> : paused || loading ? <Play size={14} fill="currentColor" /> : <Pause size={14} />}
        </button>
        {!failed && (
          <button type="button" className="media-status-skip" disabled={loading || !duration}
            aria-label={forward} title={forward} onClick={() => skipCurrentAudio(5)}>
            <RotateCw size={24} aria-hidden="true" /><span aria-hidden="true">5</span>
          </button>
        )}
      </div>
      <span className={failed ? 'media-status-error' : 'sr-only'} role="status" title={label}>{label}</span>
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
    </aside>
  );
}
