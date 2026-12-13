import { useLessonState } from '../utils/lessonState.js';
import React, { useEffect, useMemo, useState } from 'react';
import { Eye, EyeOff, Film, Home, Volume2 } from 'lucide-react';
import { playAudioFile, stopCurrentAudio } from '../../utils/audioPlayer.js';
import { assetUrl } from '../../utils/urls.js';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import SiteVideoModal from '../components/SiteVideoModal.jsx';
import { SITE_PRAYERS } from '../data/siteEzanAmentuData.js';
import { PRAYER_VIDEO_SEGMENTS } from '../data/siteMediaSegments.js';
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

export default function LessonEzanAmentuPage({
  prayerId = 'ezan-duasi',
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
  const current = SITE_PRAYERS[prayerId] || SITE_PRAYERS['ezan-duasi'];
  const isSingleView = current.id === 'rabbena-atina' || current.id === 'rabbenagfirli';
  const [viewMode, setViewMode] = useLessonState('viewMode', 'cards');
  const [showRead, setShowRead] = useLessonState('showRead', true);
  const [showMeaning, setShowMeaning] = useLessonState('showMeaning', true);
  const [memMode, setMemMode] = useLessonState('memMode', false);
  const [revealedIds, setRevealedIds] = useLessonState('revealedIds', () => new Set());
  const [highlightedIdx, setHighlightedIdx] = useState(null);
  const [highlightedGroup, setHighlightedGroup] = useState(null);
  const [videoOpen, setVideoOpen] = useState(false);
  const [playingIdx, setPlayingIdx] = useState(null);
  const [playingClipKey, setPlayingClipKey] = useState(null);
  const [arSize, setArSize] = useState(() => loadTileSize());

  const phraseSegments = PRAYER_VIDEO_SEGMENTS[current.id] || null;
  const videoSegments = useMemo(() => {
    if (!phraseSegments) return [];
    const valid = phraseSegments.filter(Boolean);
    const uniqueStarts = new Set(valid.map((pair) => pair[0]));
    if (uniqueStarts.size <= 1) return [];
    return phraseSegments
      .map((pair, idx) =>
        pair
          ? {
              key: `phrase-${idx + 1}`,
              label: de ? `${idx + 1}. Abschnitt` : `${idx + 1}. Bölüm`,
              startSec: pair[0],
              endSec: pair[1],
            }
          : null
      )
      .filter(Boolean);
  }, [phraseSegments, de]);

  useEffect(() => {
    setHighlightedIdx(null);
    setHighlightedGroup(null);
    setVideoOpen(false);
    setPlayingIdx(null);
    setPlayingClipKey(null);
    return () => {
      stopCurrentAudio();
      stopMediaSegment();
    };
  }, [prayerId]);

  const playClip = (audioPath, key) => {
    setVideoOpen(false);
    setPlayingIdx(null);
    if (playingClipKey === key) {
      stopMediaSegment();
      setPlayingClipKey(null);
      return;
    }
    setPlayingClipKey(key);
    playMediaSegment(assetUrl(audioPath), {
      speed,
      onEnd: () => setPlayingClipKey((prev) => (prev === key ? null : prev)),
    });
  };

  const toggleVideo = () => {
    stopCurrentAudio();
    stopMediaSegment();
    setPlayingIdx(null);
    setPlayingClipKey(null);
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

  const handleCardClick = (phrase, idx) => {
    if (!memMode) {
      const mediaSrc = current.audio.video || current.audio.arabic;
      if (mediaSrc) {
        if (playingIdx === idx) {
          stopMediaSegment();
          setPlayingIdx(null);
          return;
        }
        const hasSegmentMap = Array.isArray(phraseSegments);
        const range = hasSegmentMap ? phraseSegments[idx] : undefined;
        if (hasSegmentMap && range === null) {
          stopMediaSegment();
          setPlayingIdx(null);
          return;
        }
        setVideoOpen(false);
        setPlayingClipKey(null);
        setPlayingIdx(idx);
        playMediaSegment(assetUrl(mediaSrc), {
          startSec: range ? range[0] : 0,
          endSec: range ? range[1] : null,
          speed,
          onEnd: () => setPlayingIdx((prev) => (prev === idx ? null : prev)),
        });
      }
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
              <h1>{de ? current.titleDe : current.titleTr}</h1>
              <span>
                {de ? '2. Teil · Bittgebete & Tesbihât' : '2. Bölüm · Namaz Duaları ve Tesbihât'}
              </span>
            </div>
          </div>

          <div className="sf-head-right">
            {current.audio.video ? (
              <button
                type="button"
                className="sez-play-primary"
                aria-expanded={videoOpen}
                onClick={toggleVideo}
              >
                <Film size={15} aria-hidden="true" />
                <span>{de ? 'Video abspielen' : 'Arapça Videolu Dinle'}</span>
              </button>
            ) : (
              <button
                type="button"
                className="sez-play-primary"
                onClick={() =>
                  playClip(
                    current.audio.arabic,
                    de ? `${current.titleDe} · Arabisch` : `${current.titleTr} · Arapça`
                  )
                }
              >
                <Volume2 size={15} aria-hidden="true" />
                <span>{de ? 'Arabisch' : 'Arapça Dinle'}</span>
              </button>
            )}

            <button
              type="button"
              className="sr-narrate-btn"
              onClick={() =>
                playClip(
                  de ? current.audio.meaningDe : current.audio.meaningTr,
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

        <section key={current.id} className="sr-stage" aria-live="polite">
          <div className="sez-sub-strip">
            <p>{de ? current.noteDe : current.noteTr}</p>

            <div className="sez-tools">
              {!isSingleView && (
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

              {(viewMode === 'cards' || isSingleView) && (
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

              {!isSingleView && viewMode === 'cards' && memMode && (
                <span className="spr-progress-pill">
                  {de
                    ? `${revealedIds.size} / ${current.phrases.length}`
                    : `Açılan: ${revealedIds.size} / ${current.phrases.length}`}
                </span>
              )}
            </div>
          </div>

          {current.audio.video && (
            <SiteVideoModal
              open={videoOpen}
              src={assetUrl(current.audio.video)}
              title={de ? current.titleDe : current.titleTr}
              segments={videoSegments}
              lang={lang}
              initialSpeed={speed}
              onClose={() => setVideoOpen(false)}
            />
          )}

          {!isSingleView && viewMode === 'cards' ? (
            <>
              <div className="spr-grid">
                {current.phrases.map((phrase, idx) => {
                  const isRevealed = revealedIds.has(phrase.id);
                  const isHidden = memMode && !isRevealed;
                  const isHighlighted =
                    playingIdx === idx ||
                    highlightedIdx === idx ||
                    (highlightedGroup !== null && phrase.group === highlightedGroup);
                  return (
                    <button
                      key={phrase.id}
                      type="button"
                      className={[
                        'spr-card',
                        phrase.span2 ? 'is-span2' : '',
                        phrase.cenaze ? 'is-cenaze' : '',
                        isHidden ? 'is-ezber-hidden' : '',
                        isRevealed && memMode ? 'is-revealed' : '',
                        isHighlighted ? 'is-highlighted' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      onClick={() => handleCardClick(phrase, idx)}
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
                        {phrase.cenaze && (
                          <span className="spr-cenaze-badge">
                            {de ? 'Nur Totengebet' : 'Sadece Cenaze Namazı'}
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

              {current.groups && (
                <div className="spr-pillars">
                  <span className="spr-pillars-label">
                    {de ? 'Aufbau des Gebets (tippen):' : 'Duanın 3 Bölümü (dokun ve gör):'}
                  </span>
                  <div className="spr-pillars-list">
                    {current.groups.map((grp) => (
                      <button
                        key={grp.id}
                        type="button"
                        className={`spr-pillar-chip ${highlightedGroup === grp.id ? 'is-active' : ''}`}
                        onClick={() =>
                          setHighlightedGroup((prev) => (prev === grp.id ? null : grp.id))
                        }
                      >
                        {de ? grp.de : grp.tr}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {current.footnoteTr && (
                <div className="spr-footnote">
                  <span>{de ? current.footnoteDe : current.footnoteTr}</span>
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
              <button
                type="button"
                className={[
                  'spr-full-box',
                  'is-clickable',
                  playingIdx === 0 ? 'is-highlighted' : '',
                  isSingleView && memMode && !revealedIds.has('full') ? 'is-ezber-hidden' : '',
                  isSingleView && memMode && revealedIds.has('full') ? 'is-revealed' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => {
                  if (isSingleView && memMode) {
                    setRevealedIds((prev) => {
                      const next = new Set(prev);
                      if (next.has('full')) next.delete('full');
                      else next.add('full');
                      return next;
                    });
                    return;
                  }
                  handleCardClick(current.phrases[0], 0);
                }}
              >
                {isSingleView && memMode && !revealedIds.has('full') && (
                  <span className="spr-reveal-hint">
                    {de ? 'Tippen zum Aufdecken' : 'Açmak için dokun'}
                  </span>
                )}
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
              </button>
              {showMeaning && (
                <div className="spr-full-box">
                  <div className="spr-full-label">{de ? 'Bedeutung' : 'Anlamı'}</div>
                  <p className="spr-full-meaning">
                    {de ? current.fullMeaningDe : current.fullMeaningTr}
                  </p>
                </div>
              )}
              {isSingleView && current.footnoteTr && (
                <div className="spr-footnote">
                  <span>{de ? current.footnoteDe : current.footnoteTr}</span>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
