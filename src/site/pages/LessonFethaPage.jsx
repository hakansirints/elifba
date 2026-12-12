import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Home,
  Volume2,
} from 'lucide-react';
import { playAudioFile, stopCurrentAudio, sfx } from '../../utils/audioPlayer.js';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import {
  FETHA_LETTERS,
  FETHA_NARRATION,
  FETHA_CONTRAST_PAIRS,
  fethaById,
} from '../data/siteFethaData.js';
import '../styles/site-lesson-rules.css';
import '../styles/site-lesson-fetha.css';

const SIZE_MIN = 26;
const SIZE_MAX = 54;
const SIZE_STEP = 4;
const SIZE_DEFAULT = 40;
const SIZE_KEY = 'elifba_site_letters_size_v1';

const STEP_META = [
  { id: 'intro', tr: '1. Üstün Nedir?', de: '1. Was ist Fetha?' },
  { id: 'contrast', tr: '2. Kalın ↔ İnce', de: '2. Dunkel ↔ Hell' },
  { id: 'grid', tr: '3. 28 Harfi Oku', de: '3. 28 Buchstaben' },
];

function loadTileSize() {
  try {
    const n = Number(window.localStorage?.getItem(SIZE_KEY));
    if (Number.isFinite(n) && n >= SIZE_MIN && n <= SIZE_MAX) return n;
  } catch {
    // Ignore storage errors
  }
  return SIZE_DEFAULT;
}

export default function LessonFethaPage({
  lang = 'tr',
  speed = 1,
  theme = 'aqua',
  effects = true,
  onGoHome,
  onOpenExamples,
  onLangChange,
  onThemeChange,
  onEffectsChange,
}) {
  const de = lang === 'de';
  const [step, setStep] = useState(0);
  const [filterKind, setFilterKind] = useState('all'); // 'all' | 'thick' | 'ra' | 'thin'
  const [readIds, setReadIds] = useState(() => new Set());
  const [arSize, setArSize] = useState(() => loadTileSize());
  const [lastPlayed, setLastPlayed] = useState('');

  const sampleThin = fethaById(2); // بَ
  const sampleThick = fethaById(7); // خَ
  const sampleRa = fethaById(10); // رَ

  const playItem = (item, markRead = false) => {
    if (!item?.audio) return;
    stopCurrentAudio();
    setLastPlayed(item.char);
    if (markRead) {
      setReadIds((prev) => {
        if (prev.has(item.id)) return prev;
        const next = new Set(prev);
        next.add(item.id);
        return next;
      });
    }
    playAudioFile(item.audio, {
      label: item.char,
      speed,
      presentation: 'quiet',
    });
  };

  const playNarration = () => {
    stopCurrentAudio();
    const audioPath = FETHA_NARRATION[lang] || FETHA_NARRATION.tr;
    const label = de ? '1. Fetha · Erklärung' : '1. Üstün (Fetha) · Konu Anlatımı';
    setLastPlayed(label);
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

  const goStep = (nextIdx) => {
    const clamped = Math.max(0, Math.min(STEP_META.length - 1, nextIdx));
    if (clamped === step) return;
    sfx.playStar();
    setStep(clamped);
  };

  return (
    <div className="sf-shell" style={{ '--sf-ar-size': `${arSize}px` }}>
      <div className="sf-container">
        {/* Top Lesson Bar */}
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
              <h1>{de ? 'Vokalzeichen · 1. Fetha' : 'Harekeler · 1. Üstün (Fetha)'}</h1>
              <span>
                {de
                  ? 'Der leicht schräge Strich über dem Buchstaben ( َ )'
                  : 'Harflerin üzerine konulan eğik çizgi ( َ )'}
              </span>
            </div>
          </div>

          <div className="sf-head-right">
            <button
              type="button"
              className="sr-narrate-btn"
              onClick={playNarration}
            >
              <Volume2 size={15} aria-hidden="true" />
              <span>{de ? 'Erklärung' : 'Konuyu Dinle'}</span>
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

        {/* 3-Step Progress Bar */}
        <nav className="sr-stepper" aria-label={de ? 'Lernschritte' : 'Öğrenme adımları'}>
          <div className="sr-stepper-top">
            <span className="sr-step-count">
              {de ? `Schritt ${step + 1} / ${STEP_META.length}` : `Adım ${step + 1} / ${STEP_META.length}`}
            </span>
            <span className="sr-hint-status">
              {lastPlayed
                ? `🔊 ${lastPlayed}`
                : de
                  ? 'Tippe auf die Buchstaben, um sie zu hören'
                  : 'Sesini duymak için harflere dokun'}
            </span>
          </div>

          <div className="sr-progress-track">
            <div
              className="sr-progress-fill"
              style={{ width: `${((step + 1) / STEP_META.length) * 100}%` }}
            />
          </div>

          <div className="sr-pills">
            {STEP_META.map((item, idx) => {
              const isActive = idx === step;
              const isDone = idx < step;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`sr-pill ${isActive ? 'is-active' : isDone ? 'is-done' : ''}`}
                  aria-current={isActive ? 'step' : undefined}
                  onClick={() => goStep(idx)}
                >
                  {isDone && <Check size={12} aria-hidden="true" />}
                  <span>{de ? item.de : item.tr}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Main Scrollable Stage */}
        <section key={step} className="sr-stage" aria-live="polite">
          {step === 0 && (
            <>
              <div className="sr-stage-head">
                <span className="sr-eyebrow">
                  {de ? '1. Schritt · Die Vokalzeichen' : '1. Adım · Harekeler ve Üstün'}
                </span>
                <h2>{de ? 'Was ist das Fetha ( َ )?' : 'Üstün (Fetha) Nedir?'}</h2>
                <p>
                  {de
                    ? 'Vokalzeichen helfen beim Lesen der Buchstaben. Es gibt drei Vokalzeichen: Fetha, Kesra und Damme.'
                    : 'Hareke, harfleri okutmaya yarayan işaretlere denir. Harekeler üç tanedir: Üstün, Esre ve Ötre.'}
                </p>
              </div>

              <div className="sf-vowels-strip">
                <div className="sf-vowel-card is-now">
                  <span className="sf-vowel-glyph font-quran" lang="ar" dir="rtl">بَ</span>
                  <span className="sf-vowel-name">
                    {de ? '1. Fetha (Jetzt)' : '1. Üstün (Şimdi)'}
                  </span>
                </div>
                <div className="sf-vowel-card">
                  <span className="sf-vowel-glyph font-quran" lang="ar" dir="rtl">بِ</span>
                  <span className="sf-vowel-name">{de ? '2. Kesra' : '2. Esre'}</span>
                </div>
                <div className="sf-vowel-card">
                  <span className="sf-vowel-glyph font-quran" lang="ar" dir="rtl">بُ</span>
                  <span className="sf-vowel-name">{de ? '3. Damme' : '3. Ötre'}</span>
                </div>
              </div>

              <div className="sf-spotlight">
                {sampleThin && (
                  <button
                    type="button"
                    className="sf-sample-btn"
                    aria-label={sampleThin.char}
                    onClick={() => playItem(sampleThin)}
                  >
                    <span className="sf-sample-tag">↑ {de ? 'Oben' : 'Üstte'}</span>
                    <span className="sf-sample-ar font-quran" lang="ar" dir="rtl">
                      {sampleThin.char}
                    </span>
                  </button>
                )}

                <div className="sf-spotlight-copy">
                  <strong>
                    {de
                      ? 'Ein leicht schräger Strich über dem Buchstaben'
                      : 'Harflerin üzerine konulan eğik bir çizgidir'}
                  </strong>
                  <p>
                    {de
                      ? 'Mit dem Fetha lesen wir die dunklen (roten) Buchstaben mit einem „a“, die hellen Buchstaben mit einem Vokal zwischen „e und a“.'
                      : 'Üstün, kalın (kırmızı) harfleri “a” sesiyle, ince harfleri ise “e – a” arası bir sesle okutur.'}
                  </p>
                </div>

                {sampleThick && (
                  <button
                    type="button"
                    className="sf-sample-btn is-thick"
                    aria-label={sampleThick.char}
                    onClick={() => playItem(sampleThick)}
                  >
                    <span className="sf-sample-tag">↑ {de ? 'Oben' : 'Üstte'}</span>
                    <span className="sf-sample-ar font-quran" lang="ar" dir="rtl">
                      {sampleThick.char}
                    </span>
                  </button>
                )}
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <div className="sr-stage-head">
                <span className="sr-eyebrow is-red">
                  {de ? '2. Schritt · Klangunterschied' : '2. Adım · Ses Farkını Duy'}
                </span>
                <h2>
                  {de
                    ? 'Hell („e–a“) und Dunkel („a“) vergleichen'
                    : 'İnce (“e–a”) ile Kalın (“a”) Farkını Dinle'}
                </h2>
                <p>
                  {de
                    ? 'Tippe in jedem Paar nacheinander auf beide Buchstaben und höre den Unterschied zwischen hell und dunkel.'
                    : 'Her çiftteki iki harfe sırayla dokun ve ince ile kalın üstün ses farkını kulağınla ayırt et.'}
                </p>
              </div>

              <div className="sf-pairs-grid">
                {FETHA_CONTRAST_PAIRS.map((pair) => {
                  const thin = fethaById(pair.thinId);
                  const thick = fethaById(pair.thickId);
                  if (!thin || !thick) return null;
                  return (
                    <div key={pair.id} className="sf-pair-card">
                      <button
                        type="button"
                        className="sf-pair-btn"
                        aria-label={thin.char}
                        onClick={() => playItem(thin)}
                      >
                        <span className="sf-pair-ar font-quran" lang="ar" dir="rtl">
                          {thin.char}
                        </span>
                        <span className="sf-pair-lbl">
                          {de ? 'Hell · e–a' : 'İnce · e–a'}
                        </span>
                      </button>
                      <span className="sf-pair-vs" aria-hidden="true">↔</span>
                      <button
                        type="button"
                        className="sf-pair-btn is-thick"
                        aria-label={thick.char}
                        onClick={() => playItem(thick)}
                      >
                        <span className="sf-pair-ar font-quran" lang="ar" dir="rtl">
                          {thick.char}
                        </span>
                        <span className="sf-pair-lbl">
                          {de ? 'Dunkel · a' : 'Kalın · a'}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>

              {sampleRa && (
                <div className="sr-ra-card">
                  <button
                    type="button"
                    className="sr-ra-btn font-quran"
                    lang="ar"
                    dir="rtl"
                    aria-label={sampleRa.char}
                    onClick={() => playItem(sampleRa)}
                  >
                    {sampleRa.char}
                  </button>
                  <div className="sr-ra-copy">
                    <strong>{de ? 'Besonderer Buchstabe: رَ' : 'Özel Harf: رَ'}</strong>
                    <span>
                      {de
                        ? 'Mit Fetha wird رَ dunkel („a“) ausgesprochen.'
                        : 'Üstün harekesi aldığında kalın (“a”) sesle okunur.'}
                    </span>
                  </div>
                </div>
              )}
            </>
          )}

          {step === 2 && (
            <>
              <div className="sf-grid-head">
                <div>
                  <h2>
                    {de
                      ? 'Alle 28 Buchstaben mit Fetha ( َ )'
                      : '28 Harfi Üstün ( َ ) ile Dinle ve Oku'}
                  </h2>
                  <p>
                    {readIds.size} / {FETHA_LETTERS.length}{' '}
                    {de ? 'gelesen · Von rechts nach links tippen' : 'okundu · Sağdan sola sırayla dokun'}
                  </p>
                </div>

                <div className="sr-filter-row" role="group" aria-label={de ? 'Filter' : 'Filtre'}>
                  {[
                    ['all', de ? 'Alle (28)' : 'Tümü (28)'],
                    ['thick', de ? 'Dunkel (7)' : 'Kalın (7)'],
                    ['ra', 'رَ (1)'],
                    ['thin', de ? 'Hell (20)' : 'İnce (20)'],
                  ].map(([k, lbl]) => (
                    <button
                      key={k}
                      type="button"
                      className={`sr-filter-btn ${filterKind === k ? 'is-active' : ''}`}
                      aria-pressed={filterKind === k}
                      onClick={() => setFilterKind(k)}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="sf-grid" dir="rtl" role="list">
                {FETHA_LETTERS.map((item) => {
                  const matches = filterKind === 'all' || item.kind === filterKind;
                  const done = readIds.has(item.id);
                  const cls = ['sf-tile', 'font-quran'];
                  if (done) cls.push('is-done');
                  if (item.kind === 'thick') cls.push('is-thick');
                  if (item.kind === 'ra') cls.push('is-ra');
                  if (!matches) cls.push('is-dim');

                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="listitem"
                      className={cls.join(' ')}
                      aria-label={item.char}
                      onClick={() => playItem(item, true)}
                    >
                      {done && (
                        <span className="sf-tile-check" aria-hidden="true">
                          <Check size={13} />
                        </span>
                      )}
                      <span lang="ar">{item.char}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </section>

        {/* Bottom Step Navigation */}
        <div className="sr-footer-nav">
          <button
            type="button"
            className="sr-nav-btn sr-nav-prev"
            disabled={step === 0}
            onClick={() => goStep(step - 1)}
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>{de ? 'Zurück' : 'Önceki'}</span>
          </button>

          <div className="sr-dots" aria-hidden="true">
            {STEP_META.map((item, idx) => (
              <span
                key={item.id}
                className={`sr-dot ${idx === step ? 'is-active' : idx < step ? 'is-done' : ''}`}
              />
            ))}
          </div>

          {step < STEP_META.length - 1 ? (
            <button
              type="button"
              className="sr-nav-btn sr-nav-next"
              onClick={() => goStep(step + 1)}
            >
              <span>{de ? 'Weiter' : 'Devam Et'}</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              className="sr-nav-btn sr-nav-next"
              onClick={() => {
                sfx.playStar();
                if (onOpenExamples) onOpenExamples();
                else onGoHome?.();
              }}
            >
              <span>
                {onOpenExamples
                  ? de
                    ? 'Übungen mit Fetha'
                    : 'Okuma Örneklerine Geç'
                  : de
                    ? 'Fertig'
                    : 'Dersi Bitir'}
              </span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
