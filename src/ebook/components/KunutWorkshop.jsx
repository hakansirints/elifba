import { useActivitySession, ActivityHelp } from './ActivitySession.jsx';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, Cloud, Layers, Link2, Puzzle, RotateCcw, Sparkles, Square, Star, Volume2, X } from 'lucide-react';
import { KUNUT_DUAS, getDuaWords } from '../../data/kunutData.js';
import { shuffle } from '../../data/alphabetData.js';
import { assetUrl } from '../../utils/urls.js';
import { stopCurrentAudio, sfx } from '../../utils/audioPlayer.js';
import '../styles/kunut-workshop.css';

const MODES = [
  { id: 'ladder', Icon: Layers, tr: 'Yankı Merdiveni', de: 'Echo-Treppe' },
  { id: 'train', Icon: Puzzle, tr: 'Dua Treni', de: 'Bittgebet-Zug' },
  { id: 'eraser', Icon: Cloud, tr: 'Sihirli Silgi', de: 'Zauberradierer' },
];

export const FADE_LEVELS = [
  { id: 0, ratio: 0, tr: '1. Hepsi Açık', de: '1. Alle sichtbar' },
  { id: 1, ratio: 0.3, tr: '2. %30 Gizli', de: '2. 30% verdeckt' },
  { id: 2, ratio: 0.65, tr: '3. %65 Gizli', de: '3. 65% verdeckt' },
  { id: 3, ratio: 1, tr: '4. Tam Ezber', de: '4. Komplett auswendig' },
];

const PLAYBACK_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const ARABIC_SIZE_MIN = 18;
const ARABIC_SIZE_MAX = 36;
const ARABIC_SIZE_STEP = 4;
const ARABIC_SIZE_KEY = 'elifba_kunut_ar_size_v1';

function loadArabicSize() {
  try {
    const val = Number(window.localStorage?.getItem(ARABIC_SIZE_KEY));
    if (Number.isFinite(val) && val >= ARABIC_SIZE_MIN && val <= ARABIC_SIZE_MAX) return val;
  } catch {
    // Ignore storage errors
  }
  return 24;
}

export default function KunutWorkshop({
  initialMode = 'ladder',
  onModeChange,
  lang = 'tr',
  speed = 1,
  onBack,
  onFinish,
  backLabel,
  closeMode = false,
}) {
  const de = lang === 'de';
  const { options, paused, clock, replay } = useActivitySession();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [expanded, setExpanded] = useState({});
  const [eraserDone, setEraserDone] = useState(false);
  const [mode, setMode] = useState(initialMode);
  const [duaId, setDuaId] = useState(options.dua ?? 'kunut1');
  const [showArabic, setShowArabic] = useState(false);
  const [arabicSize, setArabicSize] = useState(() => loadArabicSize());

  const adjustArabicSize = (delta) => {
    setArabicSize(prev => {
      const next = Math.max(ARABIC_SIZE_MIN, Math.min(ARABIC_SIZE_MAX, prev + delta));
      try { window.localStorage?.setItem(ARABIC_SIZE_KEY, String(next)); } catch { /* ignore */ }
      return next;
    });
  };

  // Authentic audio segment player state
  const [playingKey, setPlayingKey] = useState(null);
  const [playbackRate, setPlaybackRate] = useState(1);
  const mediaRef = useRef(null);
  const stopAtRef = useRef(null);
  const onSegmentCompleteRef = useRef(null);
  const playbackRateRef = useRef(1);
  playbackRateRef.current = playbackRate;

  // Mode 1: Yankı Merdiveni state
  const [repeatCounts, setRepeatCounts] = useState({});
  const [activeStepId, setActiveStepId] = useState(() => KUNUT_DUAS[duaId].steps[0].id);
  const [chainOpen, setChainOpen] = useState(false);

  // Mode 2: Dua Treni state (fixed-length slot array supports both tap-in-order AND drag-to-any-wagon!)
  const [trainStepIdx, setTrainStepIdx] = useState(0);
  const [trainPlaced, setTrainPlaced] = useState([]);
  const [trainBank, setTrainBank] = useState([]);
  const [trainWrongIdx, setTrainWrongIdx] = useState(null);
  const [trainErrors, setTrainErrors] = useState(0);
  const [trainDone, setTrainDone] = useState(false);
  const [trainMsg, setTrainMsg] = useState('');
  const [dragState, setDragState] = useState(null); // { tile, x, y, overIdx }
  const dragRef = useRef(null);
  const wagonElsRef = useRef([]);

  // Mode 3: Sihirli Silgi state
  const [fadeLevel, setFadeLevel] = useState(options.fade ?? 1);
  const [fadeSeed, setFadeSeed] = useState(0);
  const [peekingIds, setPeekingIds] = useState([]);
  const [peekCount, setPeekCount] = useState(0);

  const timersRef = useRef([]);
  const dua = KUNUT_DUAS[duaId] || KUNUT_DUAS.kunut1;
  const activeStep = dua.steps.find(s => s.id === activeStepId) || dua.steps[0];

  const clearTimers = () => {
    for (const id of timersRef.current) clock.cancel(id);
    timersRef.current = [];
  };

  const isPaused = useRef(false);
  const segmentId = useRef(0);
  const stopRecitation = useCallback(() => {
    segmentId.current += 1;
    stopAtRef.current = null;
    onSegmentCompleteRef.current = null;
    setPlayingKey(null);
    if (mediaRef.current) {
      mediaRef.current.onloadedmetadata = null;
      mediaRef.current.pause();
    }
    stopCurrentAudio();
  }, []);

  useEffect(() => {
    isPaused.current = paused;
    const audio = mediaRef.current;
    if (!audio || stopAtRef.current === null) return;
    if (paused) audio.pause();
    else if (audio.readyState >= 1) audio.play().catch(stopRecitation);
  }, [paused, stopRecitation]);

  /**
   * Plays an exact [startSec, endSec] segment from the authentic site recording
   * (assets/videos/Kunut_1_1.mp4 or assets/videos/kunut2.mp4) using HTML5 Audio.
   * Calls optional onComplete() strictly AFTER the segment finishes playing.
   */
  const playAuthenticSegment = useCallback((mediaPath, startSec, endSec, key, onComplete = null) => {
    stopCurrentAudio();
    const token = ++segmentId.current;
    const resolvedSrc = assetUrl(mediaPath);
    let el = mediaRef.current;
    if (!el) {
      el = new Audio();
      el.preload = 'auto';
      mediaRef.current = el;
    }

    stopAtRef.current = endSec;
    onSegmentCompleteRef.current = onComplete;
    setPlayingKey(key);

    const finishSegment = () => {
      if (token !== segmentId.current || stopAtRef.current === null) return;
      stopAtRef.current = null;
      setPlayingKey(null);
      const cb = onSegmentCompleteRef.current;
      onSegmentCompleteRef.current = null;
      if (cb) cb();
    };

    const startPlayback = () => {
      if (token !== segmentId.current) return;
      try {
        el.currentTime = startSec;
      } catch {
        // Ignore seek error before metadata
      }
      el.playbackRate = playbackRateRef.current;
      if (!isPaused.current) el.play().catch(() => {
        if (token === segmentId.current && !isPaused.current) stopRecitation();
      });
    };

    el.onerror = stopRecitation;
    el.ontimeupdate = () => {
      if (stopAtRef.current !== null && el.currentTime >= stopAtRef.current) {
        el.pause();
        finishSegment();
      }
    };
    el.onended = () => {
      finishSegment();
    };

    if (el.getAttribute('data-src') !== resolvedSrc) {
      el.setAttribute('data-src', resolvedSrc);
      el.src = resolvedSrc;
      el.onloadedmetadata = () => {
        el.onloadedmetadata = null;
        startPlayback();
      };
      el.load();
    } else if (el.readyState >= 1) {
      startPlayback();
    } else {
      el.onloadedmetadata = () => {
        el.onloadedmetadata = null;
        startPlayback();
      };
    }
  }, [stopRecitation]);

  const handleSpeedSelect = (rate) => {
    setPlaybackRate(rate);
    playbackRateRef.current = rate;
    if (mediaRef.current) {
      mediaRef.current.playbackRate = rate;
    }
  };

  useEffect(() => {
    return () => {
      clearTimers();
      stopRecitation();
    };
  }, [stopRecitation]);

  // Reset Train round when dua or trainStepIdx changes
  useEffect(() => {
    const step = dua.steps[trainStepIdx] || dua.steps[0];
    const items = step.chunks.map((text, idx) => ({ id: `${step.id}-c${idx}`, text, order: idx }));
    let shuffled = shuffle(items);
    if (shuffled.length > 1 && shuffled.every((item, i) => item.order === i)) {
      shuffled = [...shuffled.slice(1), shuffled[0]];
    }
    setTrainPlaced(Array(step.chunks.length).fill(null));
    setTrainBank(shuffled);
    setTrainWrongIdx(null);
    setTrainMsg('');
    setDragState(null);
    dragRef.current = null;
  }, [dua, trainStepIdx]);

  const handleSelectDua = (nextDuaId) => {
    if (nextDuaId === duaId) return;
    clearTimers();
    stopRecitation();
    setEraserDone(false);
    replay?.(nextDuaId);
    setDuaId(nextDuaId);
    setSettingsOpen(false);
    setActiveStepId(KUNUT_DUAS[nextDuaId].steps[0].id);
    setChainOpen(false);
    setTrainStepIdx(0);
    setTrainDone(false);
    setTrainErrors(0);
    setPeekingIds([]);
    setPeekCount(0);
  };

  const handlePlayFullDua = () => {
    if (playingKey === 'full') {
      stopRecitation();
      return;
    }
    playAuthenticSegment(dua.recitationMedia, dua.fullStartSec, dua.fullEndSec, 'full');
  };

  // --- Mode 1 Handlers ---
  const handleStepRepeat = (step) => {
    setActiveStepId(step.id);
    setChainOpen(false);
    if (playingKey === step.id) {
      stopRecitation();
      return;
    }
    playAuthenticSegment(dua.recitationMedia, step.startSec, step.endSec, step.id, () => {
      if (repeatCounts[step.id] >= 3) return;
      const counts = { ...repeatCounts, [step.id]: (repeatCounts[step.id] || 0) + 1 };
      setRepeatCounts(counts);
      if (closeMode && dua.steps.every(s => counts[s.id] >= 3)) onFinish?.({ dua: duaId });
    });
  };

  const handleChainPlay = () => {
    if (playingKey === 'chain') {
      stopRecitation();
      return;
    }
    setChainOpen(true);
    playAuthenticSegment(dua.recitationMedia, dua.fullStartSec, activeStep.endSec, 'chain');
  };

  // --- Mode 2 Handlers ---
  const currentTrainStep = dua.steps[trainStepIdx] || dua.steps[0];
  const isTrainStepComplete =
    trainPlaced.length === currentTrainStep.chunks.length &&
    trainPlaced.every(Boolean) &&
    !trainDone;

  const advanceTrainStep = () => {
    clearTimers();
    stopRecitation();
    if (trainStepIdx + 1 < dua.steps.length) {
      setTrainStepIdx(i => i + 1);
    } else {
      setTrainDone(true);
      sfx.playSuccess();
      onFinish?.({ dua: duaId, correct: dua.steps.length, total: dua.steps.length + trainErrors });
    }
  };

  const tryPlaceTileInSlot = (tile, targetSlotIdx) => {
    if (trainDone || trainPlaced[targetSlotIdx]) return;
    if (tile.order === targetSlotIdx) {
      const nextPlaced = [...trainPlaced];
      nextPlaced[targetSlotIdx] = tile;
      const nextBank = trainBank.filter(b => b.id !== tile.id);
      setTrainPlaced(nextPlaced);
      setTrainBank(nextBank);
      setTrainWrongIdx(null);

      if (nextPlaced.every(Boolean)) {
        setTrainMsg(de ? 'Super! Höre dir den ganzen Schritt an...' : 'Harika! Şimdi bu basamağı dinle, bitince sıradaki gelecek...');
        playAuthenticSegment(
          dua.recitationMedia,
          currentTrainStep.startSec,
          currentTrainStep.endSec,
          `train-${currentTrainStep.id}`,
          () => {
            const t = clock.after(() => {
              if (trainStepIdx + 1 < dua.steps.length) {
                setTrainStepIdx(i => i + 1);
              } else {
                setTrainDone(true);
                sfx.playSuccess();
                onFinish?.({ dua: duaId, correct: dua.steps.length, total: dua.steps.length + trainErrors });
              }
            }, 450);
            timersRef.current.push(t);
          }
        );
      } else {
        sfx.playPop();
      }
    } else {
      sfx.playTryAgain();
      setTrainErrors(e => e + 1);
      setTrainWrongIdx(tile.id);
      setTrainMsg(de ? 'Fast! Probiere einen anderen Waggon.' : 'Yaklaştın! Doğru vagonu veya sıradaki kelimeyi dene.');
      const t = clock.after(() => setTrainWrongIdx(null), 420);
      timersRef.current.push(t);
    }
  };

  const handleTrainTileClick = (tile) => {
    const nextEmptyIdx = trainPlaced.findIndex(slot => !slot);
    if (nextEmptyIdx === -1) return;
    tryPlaceTileInSlot(tile, nextEmptyIdx);
  };

  const findWagonAtPoint = (clientX, clientY) => {
    for (let i = 0; i < currentTrainStep.chunks.length; i++) {
      const el = wagonElsRef.current[i];
      if (!el || trainPlaced[i]) continue;
      const rect = el.getBoundingClientRect();
      if (clientX >= rect.left - 8 && clientX <= rect.right + 8 && clientY >= rect.top - 8 && clientY <= rect.bottom + 8) {
        return i;
      }
    }
    return null;
  };

  const handleTilePointerDown = (tile, e) => {
    if (trainDone || (e.pointerType === 'mouse' && e.button !== 0)) return;
    try { e.currentTarget.setPointerCapture?.(e.pointerId); } catch { /* ignore */ }
    dragRef.current = {
      pointerId: e.pointerId,
      tile,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    };
  };

  const handleTilePointerMove = (e) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    if (!d.moved && Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > 8) {
      d.moved = true;
    }
    if (d.moved) {
      const overIdx = findWagonAtPoint(e.clientX, e.clientY);
      setDragState({ tile: d.tile, x: e.clientX, y: e.clientY, overIdx });
    }
  };

  const handleTilePointerUp = (e, cancelled = false) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    dragRef.current = null;
    setDragState(null);
    if (cancelled) return;
    if (d.moved) {
      const dropIdx = findWagonAtPoint(e.clientX, e.clientY);
      if (dropIdx !== null) {
        tryPlaceTileInSlot(d.tile, dropIdx);
      }
    } else {
      handleTrainTileClick(d.tile);
    }
  };

  // --- Mode 3 Computed Hidden Words ---
  const allWords = useMemo(() => getDuaWords(duaId), [duaId]);
  const hiddenWordSet = useMemo(() => {
    const lvl = FADE_LEVELS.find(f => f.id === fadeLevel) || FADE_LEVELS[1];
    if (lvl.ratio <= 0) return new Set();
    if (lvl.ratio >= 1) return new Set(allWords.map(w => w.id));
    const candidates = allWords.filter(w => !(lvl.id === 1 && w.isStepStart));
    const count = Math.max(1, Math.round(allWords.length * lvl.ratio));
    const chosen = shuffle(candidates).slice(0, count);
    return new Set(chosen.map(w => w.id));
  }, [allWords, fadeLevel, fadeSeed]);

  const handlePeekWord = (word) => {
    if (peekingIds.includes(word.id)) return;
    setPeekingIds(prev => [...prev, word.id]);
    setPeekCount(c => c + 1);
    const t = clock.after(() => {
      setPeekingIds(prev => prev.filter(id => id !== word.id));
    }, 2400);
    timersRef.current.push(t);
  };

  const completedStepsCount = dua.steps.filter(s => (repeatCounts[s.id] || 0) >= 3).length;

  return (
    <div className={'activity-game-frame kunut-workshop-frame' + (settingsOpen ? ' settings-open' : '')} style={{ '--kunut-ar-size': `${arabicSize}px` }}>
      {/* Top Bar: Back + 3 Mode Tabs + Arabic Toggle */}
      <div className="kunut-top-bar">
        {!closeMode && (
          <button type="button" className="activity-btn" onClick={onBack} aria-label={de ? 'Zurück' : 'Geri'}>
            <ArrowLeft size={16} />
            <span>{backLabel || (de ? 'Zum Buch' : 'Kitaba Dön')}</span>
          </button>
        )}

        <div className="kunut-mode-tabs" role="tablist" aria-label={de ? 'Lernmethoden' : 'Ezber yöntemleri'}>
          {MODES.map(m => {
            const Icon = m.Icon;
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`kunut-mode-tab ${active ? 'is-active' : ''}`}
                onClick={() => {
                  stopRecitation();
                  if (active) return;
                  if (onModeChange) onModeChange(m.id, duaId);
                  else setMode(m.id);
                }}
              >
                <Icon size={15} aria-hidden="true" />
                <span>{de ? m.de : m.tr}</span>
              </button>
            );
          })}
        </div>

        {closeMode && <button type="button" className="activity-btn kunut-settings"
          aria-expanded={settingsOpen} onClick={() => setSettingsOpen(v => !v)}>
          {de ? 'Gebet ' : 'Kunût '}{duaId === 'kunut1' ? '1' : '2'} · {de ? 'Optionen' : 'Ayarlar'} {settingsOpen ? '▴' : '▾'}
        </button>}
        <div className="kunut-arabic-controls">
          <button
            type="button"
            className={`kunut-arabic-toggle ${showArabic ? 'is-on' : ''}`}
            aria-pressed={showArabic}
            onClick={() => setShowArabic(v => !v)}
          >
            <BookOpen size={14} aria-hidden="true" />
            <span>{de ? (showArabic ? 'Arabisch: An' : 'Arabisch: Aus') : (showArabic ? 'Arapça: Açık' : 'Arapça: Kapalı')}</span>
          </button>
          {showArabic && (
            <div className="kunut-ar-size-group" role="group" aria-label={de ? 'Arabische Schriftgröße' : 'Arapça yazı boyutu'}>
              <button
                type="button"
                className="kunut-ar-size-btn"
                onClick={() => adjustArabicSize(-ARABIC_SIZE_STEP)}
                disabled={arabicSize <= ARABIC_SIZE_MIN}
                aria-label={de ? 'Arabische Schrift verkleinern' : 'Arapça yazıyı küçült'}
                title={de ? 'Kleiner' : 'Küçült'}
              >
                A−
              </button>
              <button
                type="button"
                className="kunut-ar-size-btn"
                onClick={() => adjustArabicSize(ARABIC_SIZE_STEP)}
                disabled={arabicSize >= ARABIC_SIZE_MAX}
                aria-label={de ? 'Arabische Schrift vergrößern' : 'Arapça yazıyı büyüt'}
                title={de ? 'Größer' : 'Büyüt'}
              >
                A+
              </button>
            </div>
          )}
          <ActivityHelp />
          {closeMode && (
            <button
              type="button"
              className="activity-btn"
              onClick={onBack}
              aria-label={backLabel || (de ? 'Schließen' : 'Kapat')}
            >
              <X size={16} aria-hidden="true" />
              <span>{backLabel || (de ? 'Schließen' : 'Kapat')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Sub-bar: Kunût-1 / Kunût-2 Selector + Full Authentic Recitation */}
      <div className="kunut-sub-bar">
        <div className="kunut-dua-switch" role="group" aria-label={de ? 'Gebet wählen' : 'Dua seç'}>
          <button
            type="button"
            className={`kunut-pill ${duaId === 'kunut1' ? 'is-active' : ''}`}
            aria-pressed={duaId === 'kunut1'}
            onClick={() => handleSelectDua('kunut1')}
          >
            🤲 {de ? 'Qunût 1' : 'Kunût-1'} ({KUNUT_DUAS.kunut1.steps.length} {de ? 'Schritte' : 'Basamak'})
          </button>
          <button
            type="button"
            className={`kunut-pill ${duaId === 'kunut2' ? 'is-active' : ''}`}
            aria-pressed={duaId === 'kunut2'}
            onClick={() => handleSelectDua('kunut2')}
          >
            🤲 {de ? 'Qunût 2' : 'Kunût-2'} ({KUNUT_DUAS.kunut2.steps.length} {de ? 'Schritte' : 'Basamak'})
          </button>
        </div>

        <div className="kunut-audio-controls">
          <div className="kunut-speed-group" role="group" aria-label={de ? 'Abspielgeschwindigkeit' : 'Okuma hızı'}>
            {PLAYBACK_SPEEDS.map(rate => (
              <button
                key={rate}
                type="button"
                className={`kunut-speed-btn ${playbackRate === rate ? 'is-active' : ''}`}
                aria-pressed={playbackRate === rate}
                onClick={() => handleSpeedSelect(rate)}
              >
                {rate}x
              </button>
            ))}
          </div>
          <button type="button" className="kunut-listen-all-btn" onClick={handlePlayFullDua}>
            {playingKey === 'full' ? <Square size={15} fill="currentColor" aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
            <span>{playingKey === 'full' ? (de ? 'Stoppen' : 'Durdur') : (de ? 'Ganzes Gebet anhören' : 'Tüm Duayı Dinle')}</span>
          </button>
        </div>
      </div>

      {/* MODE 1: YANKI MERDİVENİ */}
      {mode === 'ladder' && (
        <div className="kunut-stage kunut-ladder-stage">
          {closeMode && <strong className="kunut-active-info" role="status">
            {de ? 'Schritt' : 'Basamak'} {activeStep.num}/{dua.steps.length} · {de ? 'Wiederholung' : 'Tekrar'} {repeatCounts[activeStep.id] || 0}/3
          </strong>}
          <div className="kunut-ladder-list">
            {dua.steps.map(step => {
              const count = repeatCounts[step.id] || 0;
              const isDone = count >= 3;
              const isSelected = activeStep.id === step.id;
              if (closeMode && isDone && !isSelected && !expanded[step.id]) return (
                <button key={step.id} type="button" className="activity-btn kunut-expand-step"
                  onClick={() => setExpanded(prev => ({ ...prev, [step.id]: true }))}>
                  ✓ {step.num}. {de ? 'Schritt anzeigen' : 'basamağı göster'} · 3/3
                </button>
              );
              const isPlaying = playingKey === step.id;
              return (
                <div
                  key={step.id}
                  className={`kunut-step-card ${isSelected ? 'is-selected' : ''} ${isDone ? 'is-done' : ''}`}
                >
                  <span className="kunut-step-num">{isDone ? <CheckCircle2 size={18} /> : step.num}</span>
                  <div className="kunut-step-copy">
                    <strong className="kunut-step-tr">{step.tr}</strong>
                    {showArabic && <span className="kunut-step-ar font-quran" lang="ar" dir="rtl">{step.ar}</span>}
                    <small className="kunut-step-meaning">{de ? step.meaningDe : step.meaningTr}</small>
                  </div>
                  <div className="kunut-step-actions">
                    {closeMode && isDone && !isSelected && <button className="activity-btn" type="button"
                      onClick={() => setExpanded(prev => ({ ...prev, [step.id]: false }))}>
                      {de ? 'Einklappen' : 'Daralt'}
                    </button>}
                    <span className="kunut-step-stars" aria-label={`${count} / 3`}>
                      {[1, 2, 3].map(n => (
                        <Star key={n} size={15} fill={n <= count ? '#f5a623' : 'none'} color={n <= count ? '#d9820b' : '#cbd5e1'} />
                      ))}
                    </span>
                    <button
                      type="button"
                      className={`kunut-repeat-btn ${isPlaying ? 'is-playing' : ''}`}
                      onClick={() => handleStepRepeat(step)}
                    >
                      {isPlaying ? <Square size={14} fill="currentColor" aria-hidden="true" /> : <Volume2 size={15} aria-hidden="true" />}
                      <span>{isPlaying ? (de ? 'Stopp' : 'Durdur') : count >= 3 ? (de ? 'Nochmal' : 'Dinle') : `${count}/3 ${de ? 'Üben' : 'Dinle'}`}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="kunut-ladder-footer">
            <span className="kunut-progress-note">
              ⭐ {completedStepsCount} / {dua.steps.length} {de ? 'Schritte gemeistert' : 'basamak tamamlandı'}
            </span>
            <button type="button" className="kunut-chain-btn" onClick={handleChainPlay}>
              {playingKey === 'chain' ? <Square size={15} fill="currentColor" aria-hidden="true" /> : <Link2 size={16} aria-hidden="true" />}
              <span>
                {playingKey === 'chain'
                  ? (de ? 'Stoppen' : 'Durdur')
                  : activeStep.num === 1
                    ? (de ? '1. Schritt anhören' : '1. Basamağı Dinle & Tekrarla')
                    : (de ? `Schritte 1–${activeStep.num} verbinden` : `1–${activeStep.num}. Basamakları Birleştirip Dinle`)}
              </span>
            </button>
          </div>

          {chainOpen && (
            <div className="kunut-chain-preview">
              <strong>🔗 {de ? `Verbundene Schritte (1–${activeStep.num}):` : `Zincirleme Okuma (1–${activeStep.num}. Basamak):`}</strong>
              <p>{dua.steps.slice(0, activeStep.num).map(s => s.tr).join(' ')}</p>
            </div>
          )}
        </div>
      )}

      {/* MODE 2: DUA TRENİ (WORDWALL UNJUMBLE) */}
      {mode === 'train' && (
        <div className="kunut-stage kunut-train-stage">
          {trainDone ? (
            <div className="kunut-train-done">
              <div className="kunut-done-badge">🏆</div>
              <h3>{de ? `${dua.titleDe} gemeistert!` : `${dua.titleTr} Treni Tamamlandı!`}</h3>
              <p>
                {de
                  ? `Alle ${dua.steps.length} Schritte richtig geordnet! Fehler: ${trainErrors}`
                  : `${dua.steps.length} basamağın tamamını doğru sırayla dizdin! Hata: ${trainErrors}`}
              </p>
              <div className="kunut-done-actions">
                <button
                  type="button"
                  className="activity-btn activity-primary"
                  onClick={() => {
                    replay?.(duaId);
                    setTrainStepIdx(0);
                    setTrainDone(false);
                    setTrainErrors(0);
                  }}
                >
                  <RotateCcw size={16} />
                  <span>{de ? 'Nochmal spielen' : 'Yeniden Oyna'}</span>
                </button>
                <button
                  type="button"
                  className="activity-btn"
                  onClick={() => handleSelectDua(duaId === 'kunut1' ? 'kunut2' : 'kunut1')}
                >
                  <Sparkles size={16} />
                  <span>{duaId === 'kunut1' ? 'Kunût-2’ye Geç' : 'Kunût-1’e Geç'}</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="kunut-train-prompt">
                <span className="kunut-train-step-pill">
                  🚂 {de ? 'Schritt' : 'Basamak'} {trainStepIdx + 1} / {dua.steps.length}
                </span>
                <button
                  type="button"
                  className="kunut-mini-speak-btn"
                  onClick={() => {
                    const key = `train-${currentTrainStep.id}`;
                    if (playingKey === key) stopRecitation();
                    else playAuthenticSegment(dua.recitationMedia, currentTrainStep.startSec, currentTrainStep.endSec, key);
                  }}
                >
                  {playingKey === `train-${currentTrainStep.id}` ? <Square size={14} fill="currentColor" aria-hidden="true" /> : <Volume2 size={15} aria-hidden="true" />}
                  <span>{playingKey === `train-${currentTrainStep.id}` ? (de ? 'Stopp' : 'Durdur') : (de ? 'Schritt anhören' : 'Bu Basamağı Dinle')}</span>
                </button>
                <span className="kunut-train-meaning">“{de ? currentTrainStep.meaningDe : currentTrainStep.meaningTr}”</span>
              </div>

              {showArabic && (
                <div className="kunut-train-arabic font-quran" lang="ar" dir="rtl">
                  {currentTrainStep.ar}
                </div>
              )}

              {/* Left-to-right Wagons (Drop Targets) */}
              <div className="kunut-wagons-row" aria-label={de ? 'Reihenfolge der Wörter' : 'Kelime vagonları'}>
                {currentTrainStep.chunks.map((_, idx) => {
                  const placed = trainPlaced[idx];
                  const isDropTarget = dragState?.overIdx === idx && !placed;
                  return (
                    <div
                      key={idx}
                      ref={el => { wagonElsRef.current[idx] = el; }}
                      className={`kunut-wagon-slot ${placed ? 'is-filled' : ''} ${isDropTarget ? 'is-drop-target' : ''}`}
                    >
                      {placed ? (
                        <strong>{placed.text}</strong>
                      ) : (
                        <span>{idx + 1}. {de ? 'Waggon' : 'Vagon'}</span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Shuffled Word Tiles (Tap OR Drag & Drop) or Next-Step Skip Action */}
              <div className="kunut-word-bank">
                <p className="kunut-bank-label">
                  {trainMsg || (de ? 'Tippe das richtige Wort an oder ziehe es in den Waggon:' : 'Doğru sıradaki taşa dokun veya istediğin vagona sürükle:')}
                </p>
                {isTrainStepComplete ? (
                  <div className="kunut-skip-wrap">
                    <button
                      type="button"
                      className="kunut-skip-btn"
                      onClick={advanceTrainStep}
                    >
                      <span>
                        {trainStepIdx + 1 < dua.steps.length
                          ? (de ? 'Ohne Warten weiter →' : 'Dinlemeden Geç →')
                          : (de ? 'Ergebnis anzeigen →' : 'Sonucu Gör →')}
                      </span>
                    </button>
                  </div>
                ) : (
                  <div className="kunut-bank-tiles">
                    {trainBank.map(tile => {
                      const isDragging = dragState?.tile.id === tile.id;
                      return (
                        <button
                          key={tile.id}
                          type="button"
                          className={`kunut-word-tile ${trainWrongIdx === tile.id ? 'is-wrong' : ''} ${isDragging ? 'is-dragging-source' : ''}`}
                          onPointerDown={e => handleTilePointerDown(tile, e)}
                          onPointerMove={handleTilePointerMove}
                          onPointerUp={e => handleTilePointerUp(e, false)}
                          onPointerCancel={e => handleTilePointerUp(e, true)}
                          onKeyDown={e => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleTrainTileClick(tile);
                            }
                          }}
                        >
                          {tile.text}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {dragState && (
                <div
                  className="kunut-drag-ghost"
                  style={{ left: `${dragState.x}px`, top: `${dragState.y}px` }}
                  aria-hidden="true"
                >
                  {dragState.tile.text}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* MODE 3: SİHİRLİ SİLGİ (PROGRESSIVE FADE) */}
      {mode === 'eraser' && (
        <div className="kunut-stage kunut-eraser-stage">
          <div className="kunut-fade-toolbar">
            {closeMode && <select className="kunut-level-select" aria-label={de ? 'Verdeckungsgrad' : 'Gizleme seviyesi'}
              value={fadeLevel} onChange={event => {
                setFadeLevel(Number(event.target.value));
                setPeekingIds([]);
                setEraserDone(false);
              }}>
              {FADE_LEVELS.map(lvl => <option value={lvl.id} key={lvl.id}>{lvl[lang]}</option>)}
            </select>}
            <div className="kunut-fade-levels" role="group" aria-label={de ? 'Verdeckungsgrad' : 'Gizleme seviyesi'}>
              {FADE_LEVELS.map(lvl => (
                <button
                  key={lvl.id}
                  type="button"
                  className={`kunut-fade-btn ${fadeLevel === lvl.id ? 'is-active' : ''}`}
                  aria-pressed={fadeLevel === lvl.id}
                  onClick={() => {
                    setFadeLevel(lvl.id);
                    setPeekingIds([]);
                  }}
                >
                  {de ? lvl.de : lvl.tr}
                </button>
              ))}
            </div>

            {fadeLevel > 0 && fadeLevel < 3 && (
              <button
                type="button"
                className="kunut-remix-btn"
                onClick={() => {
                  setFadeSeed(s => s + 1);
                  setPeekingIds([]);
                }}
              >
                <RotateCcw size={14} aria-hidden="true" />
                <span>{de ? 'Neu mischen' : 'Bulutları Karıştır'}</span>
              </button>
            )}
          </div>

          <div className="kunut-eraser-board">
            {dua.steps.map(step => {
              const stepWords = allWords.filter(w => w.stepNum === step.num);
              const lineKey = `eraser-${step.id}`;
              const isLinePlaying = playingKey === lineKey;
              return (
                <div key={step.id} className="kunut-eraser-line">
                  <button
                    type="button"
                    className={`kunut-eraser-line-num ${isLinePlaying ? 'is-playing' : ''}`}
                    title={de ? 'Diesen Schritt anhören' : 'Bu satırı orijinal sesten dinle'}
                    aria-label={de ? `Schritt ${step.num} anhören` : `${step.num}. satırı dinle`}
                    onClick={() => {
                      if (isLinePlaying) stopRecitation();
                      else playAuthenticSegment(dua.recitationMedia, step.startSec, step.endSec, lineKey);
                    }}
                  >
                    {isLinePlaying ? <Square size={12} fill="currentColor" /> : <Volume2 size={13} />}
                  </button>
                  <div className="kunut-eraser-words">
                    {stepWords.map((w, index) => {
                      const isHidden = hiddenWordSet.has(w.id);
                      const isPeeking = peekingIds.includes(w.id);
                      if (!isHidden) {
                        return <span key={w.id} className="kunut-word-chip is-visible">{w.text}</span>;
                      }
                      return (
                        <button
                          key={w.id}
                          type="button"
                          className={`kunut-word-chip is-cloud ${isPeeking ? 'is-peeking' : ''}`}
                          onClick={() => handlePeekWord(w)}
                          aria-label={isPeeking ? w.text : (de ? 'Zeile ' + step.num + ', Wort ' + (index + 1) + ' anzeigen'
                            : step.num + '. satır, ' + (index + 1) + '. kelimeyi göster')}
                        >
                          {isPeeking ? w.text : (de ? '☁️ Tippen' : '☁️ Dokun')}
                        </button>
                      );
                    })}
                    {showArabic && (
                      <div className="kunut-eraser-ar font-quran" lang="ar" dir="rtl">{step.ar}</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {closeMode && (
            <div className="game-study">
              <button type="button" className="activity-btn activity-primary" disabled={eraserDone}
                onClick={() => { stopRecitation(); setEraserDone(true); onFinish?.({ dua: duaId }); }}>
                {eraserDone ? (de ? '✓ Runde beendet' : '✓ Tur bitti') : (de ? 'Runde beenden' : 'Turu bitir')}
              </button>
            </div>
          )}
          {closeMode && eraserDone && <p role="status">{de ? 'Runde beendet. Übe bei Bedarf erneut.' : 'Tur bitti. Hatırlamakta zorlandığın satırları tekrar edebilirsin.'}</p>}
          <div className="kunut-eraser-footer">
            <span>
              💡 {de
                ? 'Tippe auf eine Wolke für das Wort oder auf 🔊 links für die Originalaufnahme!'
                : 'Takıldığın buluta dokunarak kelimeyi gör, satır başındaki 🔊 ile orijinal kaydı dinle!'}
            </span>
            <span className="kunut-peek-stat">
              ☁️ {de ? 'Tipps genutzt' : 'İpucu'}: <strong>{peekCount}</strong>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
