import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Home, Volume2 } from 'lucide-react';
import { playAudioFile, stopCurrentAudio, sfx } from '../../utils/audioPlayer.js';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import { PRAYER49_STEPS } from '../data/siteEzanAmentuData.js';
import '../styles/site-lesson-rules.css';
import '../styles/site-lesson-fetha.css';
import '../styles/site-lesson-mixed.css';
import '../styles/site-lesson-ezan.css';
import '../styles/site-lesson-prayer.css';

const SIZE_MIN = 26;
const SIZE_MAX = 54;
const SIZE_STEP = 4;
const SIZE_DEFAULT = 40;
const SIZE_KEY = 'elifba_site_letters_size_v1';

function loadTileSize() {
  try {
    const n = Number(window.localStorage?.getItem(SIZE_KEY));
    if (Number.isFinite(n) && n >= SIZE_MIN && n <= SIZE_MAX) return n;
  } catch {
    // Ignore storage errors
  }
  return SIZE_DEFAULT;
}

export default function LessonEzanAmentuPage({
  lang = 'tr',
  speed = 1,
  theme = 'aqua',
  effects = true,
  onGoHome,
  onLangChange,
  onThemeChange,
  onEffectsChange,
}) {
  const de = lang === 'de';
  const [step, setStep] = useState(0);
  const [viewMode, setViewMode] = useState('cards');
  const [showRead, setShowRead] = useState(true);
  const [showMeaning, setShowMeaning] = useState(true);
  const [memMode, setMemMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState(() => new Set());
  const [highlightedIdx, setHighlightedIdx] = useState(null);
  const [arSize, setArSize] = useState(() => loadTileSize());

  const current = PRAYER49_STEPS[step];

  useEffect(() => {
    return () => {
      stopCurrentAudio();
    };
  }, []);

  const playClip = (audioPath, label) => {
    stopCurrentAudio();
    playAudioFile(audioPath, {
      label,
      speed,
      presentation: 'activity',
    });
  };

  const adjustSize = (delta) => {
    setArSize((prev) => {
      const next = Math.max(SIZE_MIN, Math.min(SIZE_MAX, prev + delta));
      try {
        window.localStorage?.setItem(SIZE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const resetSize = () => {
    setArSize(SIZE_DEFAULT);
    try {
      window.localStorage?.setItem(SIZE_KEY, String(SIZE_DEFAULT));
    } catch {
      // Ignore storage errors
    }
  };

  const goStep = (idx) => {
    if (idx === step) return;
    stopCurrentAudio();
    sfx.playStar();
    setStep(idx);
    setRevealedIds(new Set());
    setHighlightedIdx(null);
  };

  const handleCardClick = (phrase) => {
    if (!memMode) {
      playClip(
        current.audio.arabic,
        de ? current.tabDe : current.tabTr
      );
      return;
    }
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(phrase.id)) next.delete(phrase.id);
      else next.add(phrase.id);
      return next;
    });
  };

  return (
    <div
      className="sf-shell"
      style={{ '--sf-ar-size': `${arSize}px`, '--sm-ar-size': `${arSize}px` }}
    >
      <div className="sf-container">
        <header className="sf-header">
          <div className="sf-head-left">
            <button
              type="button"
              className="sf-home-btn"
              onClick={onGoHome}
              aria-label={de ? 'Startseite' : 'Anasayfa'}
              title={de ? 'Startseite' : 'Anasayfa'}
            >
              <Home size={18} aria-hidden="true" />
            </button>
            <div className="sf-titles">
              <h1>{de ? 'Ezan-Bittgebet & Âmentu' : 'Ezan Duası ve Âmentü'}</h1>
              <span>
                {de ? '2. Teil · Bittgebete & Tesbihât' : '2. Bölüm · Namaz Duaları ve Tesbihât'}
              </span>
            </div>
          </div>

          <div className="sez-pills" role="tablist" aria-label={de ? 'Schritte' : 'Adımlar'}>
            {PRAYER49_STEPS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={step === idx}
                className={`sez-pill ${step === idx ? 'is-active' : ''}`}
                onClick={() => goStep(idx)}
              >
                {de ? item.tabDe : item.tabTr}
              </button>
            ))}
          </div>

          <div className="sf-head-right">
            <button
              type="button"
              className="sez-play-primary"
              onClick={() =>
                playClip(
                  current.audio.arabic,
                  de ? `${current.tabDe} · Arabisch` : `${current.tabTr} · Arapça`
                )
              }
            >
              <Volume2 size={15} aria-hidden="true" />
              <span>{de ? 'Arabisch' : 'Arapça Dinle'}</span>
            </button>

            <button
              type="button"
              className="sr-narrate-btn"
              onClick={() =>
                playClip(
                  de ? current.audio.meaningDe : current.audio.meaningTr,
                  de ? `${current.tabDe} · Bedeutung` : `${current.tabTr} · Anlamı`
                )
              }
            >
              <Volume2 size={15} aria-hidden="true" />
              <span>{de ? 'Bedeutung' : 'Anlamı'}</span>
            </button>

            <SiteSettingsMenu
              lang={lang}
              theme={theme}
              effects={effects}
              fontSize={{
                label: de ? 'Schriftgröße' : 'Yazı Boyutu',
                onDecrease: () => adjustSize(-SIZE_STEP),
                onReset: resetSize,
                onIncrease: () => adjustSize(SIZE_STEP),
                canDecrease: arSize > SIZE_MIN,
                canReset: arSize !== SIZE_DEFAULT,
                canIncrease: arSize < SIZE_MAX,
              }}
              onLangChange={onLangChange}
              onThemeChange={onThemeChange}
              onEffectsChange={onEffectsChange}
            />
          </div>
        </header>

        <section key={current.id} className="sr-stage" aria-live="polite">
          <div className="sez-sub-strip">
            <p>{de ? current.noteDe : current.noteTr}</p>

            <div className="sez-tools">
              <div className="spr-view-switch" role="group" aria-label={de ? 'Ansicht' : 'Görünüm'}>
                <button
                  type="button"
                  className={`spr-view-btn ${viewMode === 'cards' ? 'is-active' : ''}`}
                  aria-pressed={viewMode === 'cards'}
                  onClick={() => {
                    setViewMode('cards');
                    setHighlightedIdx(null);
                  }}
                >
                  {de ? 'Abschnitte' : 'Parça Parça'}
                </button>
                <button
                  type="button"
                  className={`spr-view-btn ${viewMode === 'full' ? 'is-active' : ''}`}
                  aria-pressed={viewMode === 'full'}
                  onClick={() => {
                    setViewMode('full');
                    setHighlightedIdx(null);
                  }}
                >
                  {de ? 'Volltext' : 'Tam Metin'}
                </button>
              </div>

              <button
                type="button"
                className={`sm-tool-btn ${showRead ? 'is-on' : ''}`}
                aria-pressed={showRead}
                onClick={() => setShowRead((v) => !v)}
              >
                <span>
                  {de
                    ? `Aussprache: ${showRead ? 'An' : 'Aus'}`
                    : `Okunuş: ${showRead ? 'Açık' : 'Kapalı'}`}
                </span>
              </button>

              <button
                type="button"
                className={`sm-tool-btn ${showMeaning ? 'is-on' : ''}`}
                aria-pressed={showMeaning}
                onClick={() => setShowMeaning((v) => !v)}
              >
                <span>
                  {de
                    ? `Bedeutung: ${showMeaning ? 'An' : 'Aus'}`
                    : `Anlamı: ${showMeaning ? 'Açık' : 'Kapalı'}`}
                </span>
              </button>

              {viewMode === 'cards' && (
                <button
                  type="button"
                  className={`sm-tool-btn ${memMode ? 'is-on' : ''}`}
                  aria-pressed={memMode}
                  onClick={() => {
                    setMemMode((v) => !v);
                    setRevealedIds(new Set());
                  }}
                >
                  {memMode ? <EyeOff size={13} aria-hidden="true" /> : <Eye size={13} aria-hidden="true" />}
                  <span>
                    {de
                      ? `Merkmodus: ${memMode ? 'An' : 'Aus'}`
                      : `Ezber: ${memMode ? 'Açık' : 'Kapalı'}`}
                  </span>
                </button>
              )}

              {viewMode === 'cards' && memMode && (
                <span className="spr-progress-pill">
                  {de
                    ? `${revealedIds.size} / ${current.phrases.length}`
                    : `Açılan: ${revealedIds.size} / ${current.phrases.length}`}
                </span>
              )}
            </div>
          </div>

          {viewMode === 'cards' ? (
            <>
              <div className="spr-grid">
                {current.phrases.map((phrase, idx) => {
                  const isRevealed = revealedIds.has(phrase.id);
                  const isHidden = memMode && !isRevealed;
                  const isHighlighted = highlightedIdx === idx;
                  return (
                    <button
                      key={phrase.id}
                      type="button"
                      className={[
                        'spr-card',
                        phrase.span2 ? 'is-span2' : '',
                        isHidden ? 'is-ezber-hidden' : '',
                        isRevealed && memMode ? 'is-revealed' : '',
                        isHighlighted ? 'is-highlighted' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      onClick={() => handleCardClick(phrase)}
                    >
                      {isHidden && (
                        <span className="spr-reveal-hint">
                          {de ? 'Tippen zum Aufdecken' : 'Açmak için dokun'}
                        </span>
                      )}
                      <div className="spr-card-head">
                        <span className="spr-num">{idx + 1}</span>
                        {showRead && (
                          <span className="spr-read">
                            {de ? phrase.okunusDe : phrase.okunusTr}
                          </span>
                        )}
                      </div>
                      <span className="spr-ar font-quran" lang="ar">
                        {phrase.ar}
                      </span>
                      {showMeaning && (
                        <span className="spr-meaning">
                          {de ? phrase.meanDe : phrase.meanTr}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {current.pillars && (
                <div className="spr-pillars">
                  <span className="spr-pillars-label">
                    {de ? '6 Glaubensartikel (tippen):' : 'İmanın 6 Şartı (dokun ve bul):'}
                  </span>
                  <div className="spr-pillars-list">
                    {current.pillars.map((pl) => (
                      <button
                        key={pl.id}
                        type="button"
                        className={`spr-pillar-chip ${highlightedIdx === pl.cardIdx ? 'is-active' : ''}`}
                        onClick={() =>
                          setHighlightedIdx((prev) => (prev === pl.cardIdx ? null : pl.cardIdx))
                        }
                      >
                        {de ? pl.de : pl.tr}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="spr-full">
              {showRead && (
                <div className="spr-full-box">
                  <div className="spr-full-label">{de ? 'Aussprache' : 'Okunuşu'}</div>
                  <p className="spr-full-read">
                    {current.phrases.map((p) => (de ? p.okunusDe : p.okunusTr)).join(' ')}
                  </p>
                </div>
              )}
              <div className="spr-full-box">
                <div className="spr-full-label">{de ? 'Arabischer Text' : 'Arapça Metin'}</div>
                <p className="spr-full-ar font-quran" lang="ar">
                  {current.phrases.map((p, idx) => (
                    <React.Fragment key={p.id}>
                      {p.ar}
                      {idx < current.phrases.length - 1 && (
                        <span className="spr-rosette" aria-hidden="true">
                          ❁
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </p>
              </div>
              {showMeaning && (
                <div className="spr-full-box">
                  <div className="spr-full-label">{de ? 'Bedeutung' : 'Anlamı'}</div>
                  <p className="spr-full-meaning">
                    {de ? current.fullMeaningDe : current.fullMeaningTr}
                  </p>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
