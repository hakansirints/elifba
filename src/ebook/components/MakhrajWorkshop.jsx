import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Ear, Play, Volume2 } from 'lucide-react';
import { LETTERS } from '../../data/alphabetData.js';
import {
  MAKHRAJ_FILTERS,
  MAKHRAJ_LETTERS,
  MAKHRAJ_ZONES,
} from '../../data/makhrajData.js';
import { playAudioFile, stopCurrentAudio } from '../../utils/audioPlayer.js';
import { assetUrl } from '../../utils/urls.js';
import '../styles/makhraj-workshop.css';

const SIZE_MIN = 20;
const SIZE_MAX = 34;
const SIZE_STEP = 2;
const SIZE_KEY = 'elifba_makhraj_ar_size_v2';

function loadArSize() {
  try {
    const n = Number(window.localStorage?.getItem(SIZE_KEY));
    if (Number.isFinite(n) && n >= SIZE_MIN && n <= SIZE_MAX) return n;
  } catch {
    // Ignore storage errors
  }
  return 26;
}

export default function MakhrajWorkshop({ lang = 'tr', speed = 1, onBack, onFinish, onExit, studiedCards, onStudy, headerActions = null, standalone = false }) {
  const de = lang === 'de';
  const [studied, setStudied] = useState(() => new Set(studiedCards));
  const [summary, setSummary] = useState(false);
  const [selectedId, setSelectedId] = useState(1);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [isSlowMotion, setIsSlowMotion] = useState(false);
  const [isVoicing, setIsVoicing] = useState(false);
  const [arSize, setArSize] = useState(() => standalone ? 26 : loadArSize());

  const audioToken = useRef(0);
  const completionReported = useRef(false);
  const selectedLetter = LETTERS.find(l => l.id === selectedId) || LETTERS[0];
  const meta = MAKHRAJ_LETTERS[selectedId] || MAKHRAJ_LETTERS[1];
  const zoneInfo = MAKHRAJ_ZONES[meta.zone] || MAKHRAJ_ZONES.bogaz;

  const playSound = (letterObj = selectedLetter, slow = isSlowMotion) => {
    if (!letterObj?.audio) return;
    audioToken.current += 1;
    const token = audioToken.current;
    setSummary(false);
    setIsVoicing(true);
    const playbackRate = slow ? 0.72 : speed;

    playAudioFile(letterObj.audio, {
      label: letterObj.char,
      speed: playbackRate,
      presentation: 'activity',
      onEnd: () => {
        if (audioToken.current !== token) return;
        setStudied(prev => new Set(prev).add(letterObj.id));
        onStudy?.(letterObj.id);
        const listenedCount = studied.size + Number(!studied.has(letterObj.id));
        if (standalone && !completionReported.current && listenedCount === LETTERS.length) {
          completionReported.current = true;
          onFinish?.({});
        }
        setIsVoicing(false);
      },
      onError: () => {
        if (audioToken.current === token) setIsVoicing(false);
      },
    });
  };

  const handleSelectLetter = (id) => {
    stopCurrentAudio();
    if (id === selectedId) {
      playSound(selectedLetter, isSlowMotion);
      return;
    }
    setSelectedId(id);
    setIsVoicing(false);
  };

  useEffect(() => {
    playSound(selectedLetter, isSlowMotion);
    return () => {
      audioToken.current += 1;
      stopCurrentAudio();
    };
  }, [selectedId, isSlowMotion]);

  const adjustSize = (delta) => {
    setArSize(prev => {
      const next = Math.max(SIZE_MIN, Math.min(SIZE_MAX, prev + delta));
      try { window.localStorage?.setItem(SIZE_KEY, String(next)); } catch { /* ignore */ }
      return next;
    });
  };

  const filteredLetters = LETTERS.filter(l => {
    if (selectedFilter === 'all') return true;
    const item = MAKHRAJ_LETTERS[l.id];
    if (selectedFilter === 'geniz') return item?.zone === 'geniz' || Boolean(item?.hasGunne);
    return item?.zone === selectedFilter;
  });

  const compareLetters = (meta.compareIds || [])
    .map(cid => LETTERS.find(l => l.id === cid))
    .filter(Boolean);

  const headImgUrl = assetUrl('assets/images/makhraj-head.jpg');

  return (
    <div
      className={`activity-game-frame makhraj-workshop-frame${standalone ? ' mk-standalone' : ''}`}
      style={{
        '--mk-ar-size': `${arSize}px`,
        '--zone-color': zoneInfo.color,
        '--zone-soft': zoneInfo.softBg,
        '--zone-border': zoneInfo.border,
      }}
    >
      {/* Top Bar */}
      {!standalone && <div className="mk-topbar">
        <div className="mk-topbar-left">
          {onBack && (
            <button
              type="button"
              className="activity-btn"
              onClick={onBack}
              aria-label={de ? 'Zurück' : 'Geri'}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span>{de ? 'Aktivitäten' : 'Etkinlikler'}</span>
            </button>
          )}
          <span className="mk-heading">
            {de ? 'Mahradsch & Aussprache-Studio' : 'Mahreç & Telaffuz Stüdyosu'}
          </span>
        </div>

        {onFinish && !onBack && (
          <div className="game-study">
            <span>{studied.size} / {LETTERS.length} {de ? 'Karten' : 'kart'}</span>
            <button type="button" className="activity-btn activity-primary" disabled={summary}
              onClick={() => { stopCurrentAudio(); setIsVoicing(false); setSummary(true); if (studied.size === LETTERS.length) onFinish({}); }}>
              {de ? 'Sitzung beenden' : 'Oturumu bitir'}
            </button>
          </div>
        )}
        <div className="mk-topbar-right">
          <div className="mk-size-group" role="group" aria-label={de ? 'Schriftgröße' : 'Arapça harf boyutu'}>
            <button
              type="button"
              className="mk-size-btn"
              onClick={() => adjustSize(-SIZE_STEP)}
              disabled={arSize <= SIZE_MIN}
              aria-label={de ? 'Verkleinern' : 'Harfleri küçült'}
            >
              A−
            </button>
            <button
              type="button"
              className="mk-size-btn"
              onClick={() => adjustSize(SIZE_STEP)}
              disabled={arSize >= SIZE_MAX}
              aria-label={de ? 'Vergrößern' : 'Harfleri büyüt'}
            >
              A+
            </button>
          </div>

          <div className="mk-speed-group" role="group" aria-label={de ? 'Geschwindigkeit' : 'Ses hızı'}>
            <button
              type="button"
              className={`mk-speed-btn ${!isSlowMotion ? 'is-active' : ''}`}
              aria-pressed={!isSlowMotion}
              onClick={() => {
                setIsSlowMotion(false);
                playSound(selectedLetter, false);
              }}
            >
              <Volume2 size={14} aria-hidden="true" />
              <span>1.0x</span>
            </button>
            <button
              type="button"
              className={`mk-speed-btn ${isSlowMotion ? 'is-active' : ''}`}
              aria-pressed={isSlowMotion}
              onClick={() => {
                setIsSlowMotion(true);
                playSound(selectedLetter, true);
              }}
            >
              <Play size={13} aria-hidden="true" />
              <span>0.75x</span>
            </button>
          </div>

          {headerActions && <div className="mk-header-actions">{headerActions}</div>}
        </div>
      </div>}

      {/* Main Studio Grid */}
      {summary ? <div className="mk-summary" role="status">
        <h3>{studied.size === LETTERS.length ? (de ? 'Alle Karten geschafft!' : 'Tüm kartlar tamamlandı!') : (de ? 'Übungsstand' : 'Çalışma özeti')}</h3>
        <p>{studied.size} / {LETTERS.length} {de ? 'Karten angehört' : 'kart dinlendi'}</p>
        <button type="button" className="activity-btn activity-primary" onClick={() => setSummary(false)}>{de ? 'Weiter üben' : 'Çalışmaya devam et'}</button>
        {onExit && <button type="button" className="activity-btn" onClick={onExit}>{de ? 'Verlassen' : 'Çık'}</button>}
      </div> : <div className="mk-studio-grid">
        {/* LEFT: Realistic Anatomical Head + 1-2-3 Guide + Sibling Compare */}
        <div className="mk-left-col">
          <div className="mk-anatomy-card">
            {/* Realistic Child-Friendly Sagittal Head + Calibrated SVG Overlay */}
            <div className="mk-head-stage">
              <img
                src={headImgUrl}
                alt={de ? 'Anatomisches Mund- und Kehlkopfmodell' : 'Çocuk dostu anatomik ağız ve boğaz mahreç kesiti'}
                className="mk-head-img"
                draggable="false"
              />
              <svg viewBox="0 0 1000 1000" className="mk-head-svg" aria-hidden="true">
                <defs>
                  <filter id="mk-glow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="8" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Passive 5-zone color landmarks so the child sees all 5 regions */}
                {Object.values(MAKHRAJ_ZONES).map(z => (
                  <g key={z.id} opacity={z.id === meta.zone ? 0 : 0.48}>
                    <circle cx={z.pin.x} cy={z.pin.y} r="13" fill="#ffffff" />
                    <circle cx={z.pin.x} cy={z.pin.y} r="8" fill={z.color} />
                  </g>
                ))}

                {/* Animated Airflow Stream */}
                {meta.airflow && (
                  <path
                    d={meta.airflow}
                    className={`mk-airflow-path ${isVoicing ? 'is-voicing' : ''}`}
                    stroke={zoneInfo.color}
                  />
                )}

                {/* Secondary Anatomical Point (e.g. Geniz Gunne or Raised Back Tongue) */}
                {meta.secondaryPoint && (
                  <g transform={`translate(${meta.secondaryPoint.x}, ${meta.secondaryPoint.y})`}>
                    <circle
                      className={`mk-pulse-ring ${isVoicing ? 'is-voicing' : ''}`}
                      r="34"
                      stroke={meta.hasGunne ? MAKHRAJ_ZONES.geniz.color : zoneInfo.color}
                    />
                    <circle cx="0" cy="0" r="16" fill="#ffffff" />
                    <circle
                      cx="0"
                      cy="0"
                      r="10"
                      fill={meta.hasGunne ? MAKHRAJ_ZONES.geniz.color : zoneInfo.color}
                    />
                  </g>
                )}

                {/* Primary Active Articulation Contact Point */}
                {meta.point && (
                  <g transform={`translate(${meta.point.x}, ${meta.point.y})`}>
                    <circle
                      className={`mk-pulse-ring ${isVoicing ? 'is-voicing' : ''}`}
                      r="42"
                      stroke={zoneInfo.color}
                    />
                    <circle
                      className={`mk-pulse-ring ring-2 ${isVoicing ? 'is-voicing' : ''}`}
                      r="42"
                      stroke={zoneInfo.color}
                    />
                    <circle cx="0" cy="0" r="24" fill="#ffffff" filter="url(#mk-glow)" />
                    <circle cx="0" cy="0" r="16" fill={zoneInfo.color} />
                    <circle cx="0" cy="0" r="6" fill="#ffffff" />
                  </g>
                )}
              </svg>

              <div className="mk-head-zone-chip">
                <span className="mk-head-zone-dot" aria-hidden="true" />
                <span>{zoneInfo.short[lang]}</span>
              </div>
            </div>

            {/* 1-2-3 Child-Friendly Guide */}
            <div className="mk-guide-pane">
              <div className="mk-guide-top">
                <div className="mk-hero-glyph font-quran" lang="ar" dir="rtl">
                  {selectedLetter.char}
                </div>
                <div className="mk-guide-meta">
                  <span className="mk-zone-pill">{meta.zoneTitle[lang]}</span>
                  <div className="mk-meta-bottom">
                    <div className="mk-traits-row">
                      {(meta.traits?.[lang] || []).map(t => (
                        <span key={t} className="mk-trait-chip">{t}</span>
                      ))}
                    </div>
                    <button
                      type="button"
                      className={`mk-play-btn ${isVoicing ? 'is-speaking' : ''}`}
                      onClick={() => playSound(selectedLetter, isSlowMotion)}
                      aria-label={de ? 'Laut anhören' : 'Harfin sesini dinle'}
                    >
                      <Volume2 size={16} aria-hidden="true" />
                      <span>{de ? 'Hören' : 'Dinle'}</span>
                    </button>
                  </div>
                </div>
              </div>

              <ol className="mk-steps-list">
                {(meta.steps?.[lang] || []).map((stepText, idx) => (
                  <li key={idx} className="mk-step-item">
                    <span className="mk-step-num" aria-hidden="true">{idx + 1}</span>
                    <span>{stepText}</span>
                  </li>
                ))}
              </ol>
            </div>
            {/* Sibling Audio Comparison Bar */}
            {compareLetters.length > 1 && (
              <div className="mk-compare-card" role="region" aria-label={de ? 'Ähnliche Laute vergleichen' : 'Kardeş harfleri karşılaştır'}>
                <span className="mk-compare-label">
                  <Ear size={16} aria-hidden="true" />
                  <span>{de ? 'Unterschied hören:' : 'Farkı Duy & Karşılaştır:'}</span>
                </span>
                <div className="mk-compare-pills" dir="rtl">
                  {compareLetters.map(cl => {
                    const clMeta = MAKHRAJ_LETTERS[cl.id];
                    const clZone = MAKHRAJ_ZONES[clMeta?.zone] || zoneInfo;
                    const active = cl.id === selectedId;
                    return (
                      <button
                        key={cl.id}
                        type="button"
                        className={`mk-compare-btn ${active ? 'is-active' : ''}`}
                        aria-pressed={active}
                        aria-label={cl.char}
                        onClick={() => handleSelectLetter(cl.id)}
                      >
                        <span className="mk-compare-ar font-quran" lang="ar">{cl.char}</span>
                        <span
                          className="mk-compare-zone-dot"
                          style={{ background: active ? '#ffffff' : clZone.color }}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Color-Dotted Compact Letter Palette */}
        <div className="mk-right-col">
          <div className="mk-filter-bar" role="group" aria-label={de ? 'Nach Bereich filtern' : 'Mahreç bölgesine göre filtrele'}>
            {MAKHRAJ_FILTERS.map(f => {
              const active = selectedFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  className={`mk-filter-chip ${active ? 'is-active' : ''}`}
                  style={{ '--chip-color': f.color }}
                  aria-pressed={active}
                  onClick={() => setSelectedFilter(f.id)}
                >
                  <span className="mk-filter-dot" aria-hidden="true" />
                  <span>{f[lang]}</span>
                </button>
              );
            })}
          </div>

          <div className="mk-palette-head">
            <span>{de ? 'Buchstabe antippen:' : 'İncelemek için harfe dokun:'}</span>
            <span>{filteredLetters.length} {de ? 'Buchstaben' : 'harf'}</span>
          </div>

          <div className="mk-letters-grid" dir="rtl" role="list">
            {filteredLetters.map(l => {
              const item = MAKHRAJ_LETTERS[l.id] || MAKHRAJ_LETTERS[1];
              const z = MAKHRAJ_ZONES[item.zone] || MAKHRAJ_ZONES.bogaz;
              const isSelected = l.id === selectedId;
              return (
                <button
                  key={l.id}
                  type="button"
                  role="listitem"
                  className={`mk-letter-tile ${studied.has(l.id) ? 'is-studied' : ''} ${isSelected ? 'is-active' : ''}`}
                  style={{
                    '--tile-zone-color': z.color,
                    '--tile-zone-soft': z.softBg,
                  }}
                  aria-pressed={isSelected}
                  aria-label={l.char}
                  onClick={() => handleSelectLetter(l.id)}
                >
                  <span className="mk-tile-dot" aria-hidden="true" />
                  <span className="mk-tile-ar font-quran" lang="ar">{l.char}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>}
    </div>
  );
}
