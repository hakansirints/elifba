import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Film,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import '../styles/site-video-modal.css';

const SPEEDS = [0.75, 1, 1.25];

function fmtTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function SiteVideoModal({
  open = false,
  src,
  title,
  segments = [],
  lang = 'tr',
  initialSpeed = 1,
  onClose,
}) {
  const de = lang === 'de';
  const videoRef = useRef(null);
  const modalRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [rate, setRate] = useState(SPEEDS.includes(initialSpeed) ? initialSpeed : 1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    if (!open || typeof document === 'undefined') return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose?.();
      } else if (e.key === ' ') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        seekBy(-5);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        seekBy(5);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const v = videoRef.current;
    if (!v) return;
    v.playbackRate = rate;
    v.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }, [open, src]);

  useEffect(() => {
    const v = videoRef.current;
    if (v) v.playbackRate = rate;
  }, [rate]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().then(() => setPlaying(true)).catch(() => {});
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const seekBy = (delta) => {
    const v = videoRef.current;
    if (!v || !Number.isFinite(v.duration)) return;
    v.currentTime = Math.max(0, Math.min(v.duration, v.currentTime + delta));
  };

  const jumpTo = (sec) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = Math.max(0, sec);
    v.play().then(() => setPlaying(true)).catch(() => {});
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  const toggleFullscreen = () => {
    const el = modalRef.current || videoRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    } else if (videoRef.current?.webkitEnterFullscreen) {
      videoRef.current.webkitEnterFullscreen();
    }
  };

  const handleSeekClick = (e) => {
    const v = videoRef.current;
    if (!v || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    v.currentTime = ratio * duration;
  };

  if (!open || !src || typeof document === 'undefined') return null;

  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const activeSegIdx = segments.findIndex(
    (seg) => currentTime >= seg.startSec - 0.15 && currentTime < seg.endSec
  );

  return createPortal(
    <div
      className="svp-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title || (de ? 'Videoplayer' : 'Video oynatıcı')}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="svp-modal" ref={modalRef}>
        <div className="svp-header">
          <div className="svp-title">
            <Film size={16} aria-hidden="true" />
            <span>{title}</span>
          </div>
          <button
            type="button"
            className="svp-close"
            onClick={onClose}
            aria-label={de ? 'Schließen' : 'Kapat'}
          >
            <X size={15} aria-hidden="true" />
            <span>{de ? 'Schließen' : 'Kapat'}</span>
          </button>
        </div>

        <div className="svp-stage" onClick={togglePlay}>
          <video
            ref={videoRef}
            className="svp-video"
            src={src}
            playsInline
            preload="metadata"
            onLoadedMetadata={(e) => {
              setDuration(e.currentTarget.duration || 0);
              e.currentTarget.playbackRate = rate;
            }}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
          />
          {!playing && (
            <button
              type="button"
              className="svp-play-overlay"
              aria-label={de ? 'Abspielen' : 'Oynat'}
              onClick={(e) => {
                e.stopPropagation();
                togglePlay();
              }}
            >
              <Play size={26} fill="currentColor" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="svp-controls">
          <div className="svp-seek-row">
            <span className="svp-time">{fmtTime(currentTime)}</span>
            <div
              className="svp-seek-track"
              role="slider"
              aria-label={de ? 'Videoposition' : 'Video konumu'}
              aria-valuemin={0}
              aria-valuemax={Math.round(duration)}
              aria-valuenow={Math.round(currentTime)}
              tabIndex={0}
              onClick={handleSeekClick}
            >
              <div className="svp-seek-fill" style={{ width: `${pct}%` }} />
            </div>
            <span className="svp-time">{fmtTime(duration)}</span>
          </div>

          <div className="svp-btn-row">
            <div className="svp-group">
              <button
                type="button"
                className="svp-cbtn is-primary"
                onClick={togglePlay}
                aria-label={playing ? (de ? 'Pause' : 'Duraklat') : (de ? 'Abspielen' : 'Oynat')}
              >
                {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} fill="currentColor" aria-hidden="true" />}
                <span>{playing ? (de ? 'Pause' : 'Duraklat') : (de ? 'Abspielen' : 'Oynat')}</span>
              </button>
              <button
                type="button"
                className="svp-cbtn"
                onClick={() => seekBy(-5)}
                aria-label={de ? '5 Sekunden zurück' : '5 saniye geri'}
              >
                <RotateCcw size={13} aria-hidden="true" />
                <span>5sn</span>
              </button>
              <button
                type="button"
                className="svp-cbtn"
                onClick={() => seekBy(5)}
                aria-label={de ? '5 Sekunden vor' : '5 saniye ileri'}
              >
                <RotateCw size={13} aria-hidden="true" />
                <span>5sn</span>
              </button>
            </div>

            <div className="svp-group">
              {SPEEDS.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  className={`svp-cbtn svp-speed-btn ${rate === sp ? 'is-on' : ''}`}
                  onClick={() => setRate(sp)}
                >
                  {sp}x
                </button>
              ))}
              <button
                type="button"
                className="svp-cbtn svp-icon-only"
                onClick={toggleMute}
                aria-label={muted ? (de ? 'Ton an' : 'Sesi aç') : (de ? 'Stumm' : 'Sessize al')}
              >
                {muted ? <VolumeX size={14} aria-hidden="true" /> : <Volume2 size={14} aria-hidden="true" />}
              </button>
              <button
                type="button"
                className="svp-cbtn svp-icon-only"
                onClick={toggleFullscreen}
                aria-label={de ? 'Vollbild' : 'Tam ekran'}
              >
                <Maximize2 size={14} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {segments.length > 1 && (
          <div className="svp-seg-strip" role="navigation" aria-label={de ? 'Abschnitte' : 'Ayet / bölüm atlama'}>
            {segments.map((seg, idx) => (
              <button
                key={seg.key || idx}
                type="button"
                className={`svp-seg-chip ${idx === activeSegIdx ? 'is-active' : ''}`}
                onClick={() => jumpTo(seg.startSec)}
              >
                {seg.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
