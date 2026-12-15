import React, { useEffect, useMemo, useState } from 'react';
import { Eye, EyeOff, Film, Home, Volume2 } from 'lucide-react';
import { playAudioFile, stopCurrentAudio } from '../../utils/audioPlayer.js';
import { assetUrl } from '../../utils/urls.js';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import SiteVideoModal from '../components/SiteVideoModal.jsx';
import { FatihaControls, FatihaWords, useFatihaRecitation } from '../components/FatihaRecitation.jsx';
import { SITE_SURAHS } from '../data/siteSurahsData.js';
import { SURAH_VIDEO_SEGMENTS } from '../data/siteMediaSegments.js';
import { playMediaSegment, stopMediaSegment } from '../utils/mediaSegmentPlayer.js';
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

export default function LessonSurahPage({
  surahId = 'fatiha',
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
  const current = SITE_SURAHS[surahId] || SITE_SURAHS.fatiha;
  const isFatiha = current.id === 'fatiha';
  const recitation = useFatihaRecitation(assetUrl(current.media.video), speed);
  const [viewMode, setViewMode] = useState('cards');
  const [showRead, setShowRead] = useState(true);
  const [showMeaning, setShowMeaning] = useState(true);
  const [memMode, setMemMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState(() => new Set());
  const [videoOpen, setVideoOpen] = useState(false);
  const [playingKey, setPlayingKey] = useState(null);
  const [arSize, setArSize] = useState(() => loadTileSize());

  const segConfig = SURAH_VIDEO_SEGMENTS[current.id] || null;
  const videoSegments = useMemo(() => {
    if (!segConfig) return [];
    const list = [];
    if (segConfig.basmala) {
      list.push({
        key: 'basmala',
        label: de ? 'Basmala' : 'Besmele',
        startSec: segConfig.basmala[0],
        endSec: segConfig.basmala[1],
      });
    }
    (segConfig.ayahs || []).forEach((pair, idx) => {
      list.push({
        key: `ayah-${idx + 1}`,
        label: de ? `${idx + 1}. Vers` : `${idx + 1}. Ayet`,
        startSec: pair[0],
        endSec: pair[1],
      });
    });
    return list;
  }, [segConfig, de]);

  useEffect(() => {
    setRevealedIds(new Set());
    setVideoOpen(false);
    setPlayingKey(null);
    return () => {
      stopCurrentAudio();
      stopMediaSegment();
    };
  }, [surahId]);

  const playClip = (audioPath, key) => {
    recitation.stop();
    setVideoOpen(false);
    if (playingKey === key) {
      stopMediaSegment();
      setPlayingKey(null);
      return;
    }
    setPlayingKey(key);
    playMediaSegment(assetUrl(audioPath), {
      speed,
      onEnd: () => setPlayingKey((prev) => (prev === key ? null : prev)),
    });
  };

  const toggleVideo = () => {
    recitation.stop();
    stopCurrentAudio();
    stopMediaSegment();
    setPlayingKey(null);
    setVideoOpen((v) => !v);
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

  const playAyahAudio = (key, range) => {
    if (playingKey === key) {
      stopMediaSegment();
      setPlayingKey(null);
      return;
    }
    setVideoOpen(false);
    setPlayingKey(key);
    playMediaSegment(assetUrl(current.media.video), {
      startSec: range ? range[0] : 0,
      endSec: range ? range[1] : null,
      speed,
      onEnd: () => setPlayingKey((prev) => (prev === key ? null : prev)),
    });
  };

  const handleCardClick = (ayah, idx) => {
    if (!memMode) {
      const range = segConfig?.ayahs?.[idx] || null;
      if (isFatiha) {
        setPlayingKey(null);
        recitation.play(range[0], idx);
        return;
      }
      playAyahAudio(`ayah-${ayah.n}`, range);
      return;
    }
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(ayah.n)) next.delete(ayah.n);
      else next.add(ayah.n);
      return next;
    });
  };

  const changeView = (mode) => {
    if (mode === viewMode) return;
    recitation.stop();
    setViewMode(mode);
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
              <h1>{de ? current.titleDe : current.titleTr}</h1>
              <span>
                {de ? '3. Teil · Kurze Gebetssuren' : '3. Bölüm · Kısa Namaz Sureleri'}
              </span>
            </div>
          </div>

          <div className="sf-head-right">
            <button
              type="button"
              className="sez-play-primary"
              aria-expanded={videoOpen}
              onClick={toggleVideo}
            >
              <Film size={15} aria-hidden="true" />
              <span>{de ? 'Video abspielen' : 'Arapça Videolu Dinle'}</span>
            </button>

            <button
              type="button"
              className="sr-narrate-btn"
              onClick={() =>
                playClip(
                  de ? current.media.meaningDe : current.media.meaningTr,
                  de ? `${current.titleDe} · Bedeutung` : `${current.titleTr} · Anlamı`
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

        <section key={current.id} className="sr-stage sr-stage--surah" aria-live="polite">
          <div className="sez-sub-strip">
            <span className="spr-meta-pill">{de ? current.metaDe : current.metaTr}</span>

            <div className="sez-tools">
              <div className="spr-view-switch" role="group" aria-label={de ? 'Ansicht' : 'Görünüm'}>
                <button
                  type="button"
                  className={`spr-view-btn ${viewMode === 'cards' ? 'is-active' : ''}`}
                  aria-pressed={viewMode === 'cards'}
                  onClick={() => changeView('cards')}
                >
                  {de ? 'Vers für Vers' : 'Ayet Ayet'}
                </button>
                <button
                  type="button"
                  className={`spr-view-btn ${viewMode === 'full' ? 'is-active' : ''}`}
                  aria-pressed={viewMode === 'full'}
                  onClick={() => changeView('full')}
                >
                  {de ? 'Ganze Sure' : 'Tam Sure'}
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
                    recitation.stop();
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
                    ? `${revealedIds.size} / ${current.ayahs.length}`
                    : `Açılan: ${revealedIds.size} / ${current.ayahs.length}`}
                </span>
              )}
            </div>
          </div>

          {current.showSeparateBasmala && (
            <button
              type="button"
              className={`spr-basmala-bar ${playingKey === 'basmala' ? 'is-highlighted' : ''}`}
              onClick={() => playAyahAudio('basmala', segConfig?.basmala || null)}
            >
              {showRead && (
                <span className="spr-basmala-read">
                  {de ? 'Bismillâhir-rahmânir-rahîm' : 'Bismillâhirrahmânirrahîm'}
                </span>
              )}
              <span className="spr-basmala-ar font-quran" lang="ar">
                بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ
              </span>
            </button>
          )}

          <SiteVideoModal
            open={videoOpen}
            src={assetUrl(current.media.video)}
            title={de ? current.titleDe : current.titleTr}
            segments={videoSegments}
            lang={lang}
            initialSpeed={speed}
            onClose={() => setVideoOpen(false)}
          />

          {recitation.error && (
            <p role="alert">{de ? 'Audio konnte nicht geladen werden. Bitte erneut versuchen.' : 'Ses yüklenemedi. Lütfen tekrar dene.'}</p>
          )}
          {viewMode === 'cards' ? (
            <div className={isFatiha ? 'spr-grid fatiha-cards' : 'spr-grid'}>
              {current.ayahs.map((ayah, idx) => {
                const isRevealed = revealedIds.has(ayah.n);
                const isHidden = memMode && !isRevealed;
                const isPlaying = isFatiha ? recitation.activeAyah === idx : playingKey === `ayah-${ayah.n}`;
                return (
                  <button
                    key={ayah.n}
                    type="button"
                    className={[
                      'spr-card',
                      ayah.span2 ? 'is-span2' : '',
                      isHidden ? 'is-ezber-hidden' : '',
                      isRevealed && memMode ? 'is-revealed' : '',
                      isPlaying ? 'is-highlighted' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={() => handleCardClick(ayah, idx)}
                  >
                    {isHidden && (
                      <span className="spr-reveal-hint">
                        {de ? 'Tippen zum Aufdecken' : 'Açmak için dokun'}
                      </span>
                    )}
                    <div className="spr-card-head">
                      <span className="spr-num spr-ayah-num">{ayah.n}</span>
                      {showRead && (
                        <span className="spr-read">{de ? ayah.okDe : ayah.okTr}</span>
                      )}
                    </div>
                    <span className={`spr-ar font-quran${isFatiha ? ' fatiha-text' : ''}`} lang="ar">
                      {isFatiha ? <FatihaWords ayah={ayah} cue={recitation.cue} /> : ayah.ar}
                    </span>
                    {showMeaning && (
                      <span className="spr-meaning">
                        {de ? ayah.meanDe : ayah.meanTr}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className={isFatiha ? 'spr-full fatiha-full' : 'spr-full'}>
              {showRead && (
                <div className="spr-full-box">
                  <div className="spr-full-label">{de ? 'Aussprache' : 'Okunuşu'}</div>
                  <p className="spr-full-read">
                    {current.ayahs.map((a) => `${a.n}. ${de ? a.okDe : a.okTr}`).join(' ')}
                  </p>
                </div>
              )}
              <div className="spr-full-box">
                {isFatiha ? (
                  <FatihaControls player={recitation} de={de} />
                ) : (
                  <div className="spr-full-label">{de ? 'Arabischer Text' : 'Arapça Metin'}</div>
                )}
                <p className={`spr-full-ar font-quran${isFatiha ? ' fatiha-text' : ''}`} lang="ar">
                  {current.ayahs.map((a) => isFatiha ? (
                    <FatihaWords key={a.n} ayah={a} cue={recitation.cue} play={recitation.play} />
                  ) : (
                    <React.Fragment key={a.n}>
                      {a.ar}
                      <span className="spr-rosette" aria-hidden="true">
                        ❁
                      </span>
                    </React.Fragment>
                  ))}
                </p>
              </div>
              {showMeaning && (
                <div className="spr-full-box">
                  <div className="spr-full-label">{de ? 'Bedeutung' : 'Anlamı'}</div>
                  <p className="spr-full-meaning">
                    {current.ayahs.map((a) => `(${a.n}) ${de ? a.meanDe : a.meanTr}`).join(' ')}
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
