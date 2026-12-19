import React, { useEffect, useId, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, Volume2 } from 'lucide-react';
import { playAudioFile, stopCurrentAudio } from '../../utils/audioPlayer.js';
import { assetUrl } from '../../utils/urls.js';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import { EZAN_AUDIO, EZAN_EXTRAS, EZAN_LINES } from '../data/siteEzanData.js';
import FocusNavigation from '../components/FocusNavigation.jsx';
import LessonLayout from '../components/LessonLayout.jsx';
import useLessonLetterSize from '../utils/useLessonLetterSize.js';
import { playMediaSegment, stopMediaSegment } from '../utils/mediaSegmentPlayer.js';
import '../styles/site-lesson-rules.css';
import '../styles/site-lesson-fetha.css';
import '../styles/site-lesson-mixed.css';
import '../styles/site-lesson-ezan.css';

export default function LessonEzanPage({
  lang = 'tr',
  speed = 1,
  theme = 'aqua',
  effects = true,
  onLangChange,
  onThemeChange,
  onEffectsChange,
}) {
  const de = lang === 'de';
  const extraTitle = de ? 'Morgengebetsruf und Kâmet' : 'Sabah Ezanı ve Kâmet';
  const extraTitleId = useId();
  const extraHeading = useRef(null);
  const jumpButton = useRef(null);
  const [memMode, setMemMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState(() => new Set());
  const { size: arSize, controls } = useLessonLetterSize(de);

  function stopPlayback() {
    stopMediaSegment();
    stopCurrentAudio();
  }

  useEffect(() => stopPlayback, []);

  const playClip = (audioPath, label) => {
    stopPlayback();
    playAudioFile(audioPath, {
      label,
      speed,
      presentation: 'activity',
    });
  };

  const handleCardClick = (item) => {
    const [startSec, endSec] = item.audioRange;
    playMediaSegment(assetUrl(EZAN_AUDIO.arabic), { startSec, endSec, speed });
    if (!memMode) return;
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(item.id)) next.delete(item.id);
      else next.add(item.id);
      return next;
    });
  };

  function scrollToContent(target) {
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'start' });
  }

  return (<>
    <div
      className="sf-shell"
      style={{ '--sf-ar-size': `${arSize}px`, '--sm-ar-size': `${arSize}px` }}
    >
      <div className="sf-container">
        <LessonLayout sectionId={2} lang={lang} title={de ? 'Der Gebetsruf (Ezan & Kâmet)' : 'Ezan ve Kâmet'}
          settings={<SiteSettingsMenu lang={lang} theme={theme} effects={effects}
            fontSize={controls} onLangChange={onLangChange} onThemeChange={onThemeChange}
            onEffectsChange={onEffectsChange} />}
          actions={
            <>
              <button ref={jumpButton} type="button" className="sm-tool-btn"
                onClick={() => scrollToContent(extraHeading.current)}>
                <ArrowDown size={16} aria-hidden="true" />
                {extraTitle}
              </button>
              <div className="sez-tools">
                <button
                  type="button"
                  className="sr-narrate-btn"
                  aria-label={de ? 'Ezan hören' : 'Ezanı Dinle'}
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
                  aria-label={de ? 'Bedeutung' : 'Anlamı'}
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
              </div>
            </>
          }>
          <div className="sez-sub-strip">
            <p>
              {de
                ? 'Mit dem Gebetsruf wird die Zeit für die Ritualgebete mitgeteilt, die den Muslimen als Pflicht auferlegt ist.'
                : 'Müslümanlara farz olan namaz vakitlerini bildirmek için yapılan bir duyurudur.'}
            </p>

            <div className="sez-tools">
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
                  className={`sez-card ${isRev ? 'is-revealed' : ''}`}
                  onClick={() => handleCardClick(line)}
                >
                  <span className="sez-repeat">{de ? line.repeatDe : line.repeatTr}</span>
                  <span className="sez-ar font-quran arabic-card-phrase" lang="ar" dir="rtl">{line.ar}</span>
                  <span className={`sez-card-text ${memMode ? 'sez-blur' : ''}`}>
                    <span className="sez-read">{de ? line.readDe : line.readTr}</span>
                    <span className="sez-meaning">{de ? line.meanDe : line.meanTr}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <section className="sez-extras" aria-labelledby={extraTitleId}>
            <header className="sez-extras-header">
              <h2 id={extraTitleId} ref={extraHeading} tabIndex={-1}>{extraTitle}</h2>
              <div className="sez-tools">
                <button type="button" className="sr-narrate-btn" onClick={() =>
                  playClip(de ? EZAN_AUDIO.explanationDe : EZAN_AUDIO.explanationTr, extraTitle)}>
                  <Volume2 size={16} aria-hidden="true" />
                  {de ? 'Erklärung anhören' : 'Bu kısmı dinle'}
                </button>
                <button type="button" className="sm-tool-btn" onClick={() => scrollToContent(jumpButton.current)}>
                  <ArrowUp size={16} aria-hidden="true" />
                  {de ? 'Zum Ezan zurück' : 'Ezan kartlarına dön'}
                </button>
              </div>
            </header>
            <div className="sez-diff-grid">
              {Object.entries(EZAN_EXTRAS).map(([id, extra]) => (
                <button key={id} type="button" className={`sez-diff-card is-${id}`}
                  onClick={() => playMediaSegment(assetUrl(extra.audio), { speed })}>
                  <span className="sez-diff-card-heading">
                    <span className="sez-diff-tag">{de ? extra.tagDe : extra.tagTr}</span>
                    <Volume2 size={18} aria-hidden="true" />
                  </span>
                  <span className="sez-diff-intro">{de ? extra.introDe : extra.introTr}</span>
                  <span className="sez-diff-ar font-quran arabic-card-phrase" lang="ar">{extra.ar}</span>
                  <span className="sez-read">{de ? extra.readDe : extra.readTr}</span>
                  <span className="sez-meaning">{de ? extra.meanDe : extra.meanTr}</span>
                </button>
              ))}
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
          </section>
        </LessonLayout>
      </div>
    </div>
    <FocusNavigation stop={stopPlayback} />
  </>);
}
