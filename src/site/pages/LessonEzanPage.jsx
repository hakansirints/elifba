import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Home, Volume2 } from 'lucide-react';
import { playAudioFile, stopCurrentAudio, sfx } from '../../utils/audioPlayer.js';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import { EZAN_AUDIO, EZAN_EXTRAS, EZAN_LINES } from '../data/siteEzanData.js';
import '../styles/site-lesson-rules.css';
import '../styles/site-lesson-fetha.css';
import '../styles/site-lesson-mixed.css';
import '../styles/site-lesson-ezan.css';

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

export default function LessonEzanPage({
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
  const [showRead, setShowRead] = useState(true);
  const [memMode, setMemMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState(() => new Set());
  const [arSize, setArSize] = useState(() => loadTileSize());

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

  const handleCardClick = (item) => {
    if (!memMode) {
      playClip(EZAN_AUDIO.arabic, de ? 'Der Gebetsruf (Ezan)' : 'Ezan Okunuşu');
      return;
    }
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(item.id)) next.delete(item.id);
      else next.add(item.id);
      return next;
    });
  };

  const goStep = (idx) => {
    if (idx === step) return;
    sfx.playStar();
    setStep(idx);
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
              <h1>{de ? 'Der Gebetsruf (Ezan)' : 'Ezan ve Kâmet'}</h1>
              <span>
                {de ? '2. Teil · Bittgebete & Tesbihât' : '2. Bölüm · Namaz Duaları ve Tesbihât'}
              </span>
            </div>
          </div>

          <div className="sez-pills" role="tablist" aria-label={de ? 'Schritte' : 'Adımlar'}>
            <button
              type="button"
              role="tab"
              aria-selected={step === 0}
              className={`sez-pill ${step === 0 ? 'is-active' : ''}`}
              onClick={() => goStep(0)}
            >
              {de ? '1. Wortlaut' : '1. Ezanın Sözleri'}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={step === 1}
              className={`sez-pill ${step === 1 ? 'is-active' : ''}`}
              onClick={() => goStep(1)}
            >
              {de ? '2. Morgengebet & Kâmet' : '2. Sabah Ezanı & Kâmet'}
            </button>
          </div>

          <div className="sf-head-right">
            <button
              type="button"
              className="sez-play-primary"
              onClick={() =>
                playClip(EZAN_AUDIO.arabic, de ? 'Der Gebetsruf (Ezan)' : 'Ezan Okunuşu')
              }
            >
              <Volume2 size={15} aria-hidden="true" />
              <span>{de ? 'Ezan hören' : 'Ezanı Dinle'}</span>
            </button>

            <button
              type="button"
              className="sr-narrate-btn"
              onClick={() =>
                playClip(
                  de ? EZAN_AUDIO.meaningDe : EZAN_AUDIO.meaningTr,
                  de ? 'Ezan · Bedeutung' : 'Ezan · Anlamı'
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

        <section key={step} className="sr-stage" aria-live="polite">
          {step === 0 ? (
            <>
              <div className="sez-sub-strip">
                <p>
                  {de
                    ? 'Mit dem Gebetsruf wird die Zeit für die Ritualgebete mitgeteilt, die den Muslimen als Pflicht auferlegt ist.'
                    : 'Müslümanlara farz olan namaz vakitlerini bildirmek için yapılan bir duyurudur.'}
                </p>

                <div className="sez-tools">
                  {!de && (
                    <button
                      type="button"
                      className="sm-tool-btn"
                      onClick={() => playClip(EZAN_AUDIO.introTr, 'Ezan · Tanım')}
                    >
                      <Volume2 size={13} aria-hidden="true" />
                      <span>Tanım</span>
                    </button>
                  )}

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
                </div>
              </div>

              <div className="sez-grid">
                {EZAN_LINES.map((line) => {
                  const isRev = revealedIds.has(line.id);
                  return (
                    <button
                      key={line.id}
                      type="button"
                      className={`sez-card ${line.span2 ? 'is-span2' : ''} ${isRev ? 'is-revealed' : ''}`}
                      onClick={() => handleCardClick(line)}
                    >
                      {line.span2 ? (
                        <>
                          <div className="sez-span2-left">
                            <span className="sez-repeat">{de ? line.repeatDe : line.repeatTr}</span>
                            <div className="sez-card-text">
                              {showRead && (
                                <span className={`sez-read ${memMode ? 'sez-blur' : ''}`}>
                                  {de ? line.readDe : line.readTr}
                                </span>
                              )}
                              <span className={`sez-meaning ${memMode ? 'sez-blur' : ''}`}>
                                {de ? line.meanDe : line.meanTr}
                              </span>
                            </div>
                          </div>
                          <span className="sez-ar font-quran" lang="ar">
                            {line.ar}
                          </span>
                        </>
                      ) : (
                        <>
                          <div className="sez-card-top">
                            <span className="sez-repeat">{de ? line.repeatDe : line.repeatTr}</span>
                            <span className="sez-ar font-quran" lang="ar">
                              {line.ar}
                            </span>
                          </div>
                          <div className="sez-card-text">
                            {showRead && (
                              <span className={`sez-read ${memMode ? 'sez-blur' : ''}`}>
                                {de ? line.readDe : line.readTr}
                              </span>
                            )}
                            <span className={`sez-meaning ${memMode ? 'sez-blur' : ''}`}>
                              {de ? line.meanDe : line.meanTr}
                            </span>
                          </div>
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <div className="sez-diff-grid">
                <article className="sez-diff-card is-sabah">
                  <span className="sez-diff-tag">
                    {de ? EZAN_EXTRAS.sabah.tagDe : EZAN_EXTRAS.sabah.tagTr}
                  </span>
                  <p className="sez-diff-intro">
                    {de ? EZAN_EXTRAS.sabah.introDe : EZAN_EXTRAS.sabah.introTr}
                  </p>
                  <div className="sez-diff-ar font-quran" lang="ar">
                    {EZAN_EXTRAS.sabah.ar}
                  </div>
                  <span className="sez-read">
                    {de ? EZAN_EXTRAS.sabah.readDe : EZAN_EXTRAS.sabah.readTr}
                  </span>
                  <span className="sez-meaning">
                    {de ? EZAN_EXTRAS.sabah.meanDe : EZAN_EXTRAS.sabah.meanTr}
                  </span>
                </article>

                <article className="sez-diff-card is-kamet">
                  <span className="sez-diff-tag">
                    {de ? EZAN_EXTRAS.kamet.tagDe : EZAN_EXTRAS.kamet.tagTr}
                  </span>
                  <p className="sez-diff-intro">
                    {de ? EZAN_EXTRAS.kamet.introDe : EZAN_EXTRAS.kamet.introTr}
                  </p>
                  <div className="sez-diff-ar font-quran" lang="ar">
                    {EZAN_EXTRAS.kamet.ar}
                  </div>
                  <span className="sez-read">
                    {de ? EZAN_EXTRAS.kamet.readDe : EZAN_EXTRAS.kamet.readTr}
                  </span>
                  <span className="sez-meaning">
                    {de ? EZAN_EXTRAS.kamet.meanDe : EZAN_EXTRAS.kamet.meanTr}
                  </span>
                </article>
              </div>

              <div className="sez-compare-strip">
                <div className="sez-compare-col">
                  <strong>{de ? 'Gebetsruf (Ezan)' : 'Ezan Nasıl Okunur?'}</strong>
                  <p>
                    {de
                      ? 'Der Gebetsruf wird langsam und laut vorgetragen, damit ihn auch die Menschen in der Umgebung hören.'
                      : 'Ezan, çevredeki insanların duyması için ağır ağır ve yüksek sesle okunur.'}
                  </p>
                </div>
                <div className="sez-compare-col">
                  <strong>{de ? 'Gebetsaufforderung (Kâmet)' : 'Kâmet Nasıl Okunur?'}</strong>
                  <p>
                    {de
                      ? 'Die Gebetsaufforderung hingegen wird etwas schneller und weniger laut dort vorgetragen, wo gebetet wird.'
                      : 'Kâmet ise biraz daha hızlı ve daha alçak bir ses ile namaz kılınacak yerde okunur.'}
                  </p>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
