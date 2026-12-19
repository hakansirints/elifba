import React, { useEffect, useState } from 'react';
import { Film, Volume2 } from 'lucide-react';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import { playAudioFile, stopCurrentAudio } from '../../utils/audioPlayer.js';
import { assetUrl } from '../../utils/urls.js';
import FocusNavigation from '../components/FocusNavigation.jsx';
import LessonLayout from '../components/LessonLayout.jsx';
import PrayerReadingStack from '../components/PrayerReadingStack.jsx';
import SiteVideoModal from '../components/SiteVideoModal.jsx';
import { SITE_PRAYERS } from '../data/siteEzanAmentuData.js';
import { PRAYER_MEANING_SEGMENTS, PRAYER_VIDEO_SEGMENTS } from '../data/siteMediaSegments.js';
import { useLessonState } from '../utils/lessonState.js';
import { playMediaSegment, stopMediaSegment } from '../utils/mediaSegmentPlayer.js';
import useLessonLetterSize from '../utils/useLessonLetterSize.js';
import '../styles/site-lesson-fetha.css';
import '../styles/site-lesson-rules.css';
import '../styles/site-lesson-ezan.css';
import '../styles/site-lesson-prayer.css';

const views = [
  { id: 'full', tr: 'Tam Metin', de: 'Volltext' },
  { id: 'parts', tr: 'Parça Parça', de: 'Abschnitte' },
];

function stopAudio() {
  stopMediaSegment();
  stopCurrentAudio();
}

export default function LessonPrayerPage({ prayerId, lang = 'tr', speed = 1, preview = false, ...settings }) {
  const prayer = SITE_PRAYERS[prayerId];
  const de = lang === 'de';
  const title = de ? prayer.titleDe : prayer.titleTr;
  const listen = de ? 'Bittgebet anhören' : 'Duayı Dinle';
  const listenMeaning = de ? 'Bedeutung anhören' : 'Anlamını Dinle';
  const meaningAudio = de ? prayer.audio.meaningDe : prayer.audio.meaningTr;
  const recitationAudio = prayer.audio.arabic || prayer.audio.video;
  const recitationRanges = PRAYER_VIDEO_SEGMENTS[prayerId];
  const meaningRanges = PRAYER_MEANING_SEGMENTS[prayerId][de ? 'de' : 'tr'];
  const watch = de ? 'Video ansehen' : 'Videoyu İzle';
  const noRecording = de ? 'Für diesen Abschnitt gibt es keine Aufnahme.' : 'Bu parçanın kaynak kaydı yok.';
  const footnote = de ? prayer.footnoteDe : prayer.footnoteTr;
  const { size, controls } = useLessonLetterSize(de);
  const [view, setView] = useLessonState('prayerView', 'full');
  const [activeClip, setActiveClip] = useState(null);
  const [videoOpen, setVideoOpen] = useState(false);
  const [highlightedGroup, setHighlightedGroup] = useState(null);

  useEffect(() => stopAudio, []);

  function stopPlayback() {
    stopAudio();
    setActiveClip(null);
    setVideoOpen(false);
  }

  function changeView(next) {
    if (view === next) return;
    stopPlayback();
    setView(next);
  }

  function playFull(type) {
    stopPlayback();
    const meaning = type === 'meaning';
    playAudioFile(meaning ? meaningAudio : recitationAudio, {
      label: meaning ? `${title} · ${de ? 'Bedeutung' : 'Anlamı'}` : title,
      speed,
      presentation: 'activity',
    });
  }

  function playPart(index, type) {
    const key = `${index}-${type}`;
    if (activeClip === key) {
      stopPlayback();
      return;
    }

    const meaning = type === 'meaning';
    const range = (meaning ? meaningRanges : recitationRanges)[index];
    if (!range) return;
    const ranges = Array.isArray(range[0]) ? range : [range];
    const url = assetUrl(meaning ? meaningAudio : recitationAudio);
    setActiveClip(key);

    function playRange(position) {
      const [startSec, endSec] = ranges[position];
      playMediaSegment(url, {
        startSec, endSec, speed,
        onEnd: () => {
          if (position + 1 < ranges.length) playRange(position + 1);
          else setActiveClip(current => current === key ? null : current);
        },
      });
    }

    playRange(0);
  }

  return (
    <>
      <div className="sf-shell" style={{ '--sf-ar-size': `${size}px` }}>
        <div className="sf-container">
          <LessonLayout sectionId={2} lang={lang} title={title}
            description={de ? prayer.noteDe : prayer.noteTr}
            settings={preview
              ? <span className="amentu-preview-label">Tasarım önizlemesi</span>
              : <SiteSettingsMenu {...settings} lang={lang} fontSize={controls} />}
            actions={
              <>
                <div className="sez-pills" role="group" aria-label={de ? 'Leseansicht' : 'Dua görünümü'}>
                  {views.map(({ id, tr, de: german }) => (
                    <button key={id} type="button" className={`sez-pill ${view === id ? 'is-active' : ''}`}
                      aria-pressed={view === id} onClick={() => changeView(id)}>{de ? german : tr}</button>
                  ))}
                </div>
                <div className="sez-tools">
                  <button type="button" className="sr-narrate-btn" aria-label={listen} onClick={() => playFull('arabic')}>
                    <Volume2 size={15} aria-hidden="true" /> {listen}
                  </button>
                  <button type="button" className="sr-narrate-btn" aria-label={listenMeaning} onClick={() => playFull('meaning')}>
                    <Volume2 size={15} aria-hidden="true" /> {listenMeaning}
                  </button>
                  {prayer.audio.video && (
                    <button type="button" className="sr-narrate-btn" aria-label={watch} aria-haspopup="dialog"
                      onClick={() => { stopPlayback(); setVideoOpen(true); }}>
                      <Film size={15} aria-hidden="true" /> {watch}
                    </button>
                  )}
                </div>
              </>
            }>
            {view === 'full' ? <PrayerReadingStack prayer={prayer} lang={lang} onListen={playFull} /> : (
              <ol className="prayer-parts sez-grid">
                {prayer.phrases.map((phrase, index) => (
                  <li key={phrase.id} className={`sez-card prayer-part${highlightedGroup !== null && phrase.group === highlightedGroup ? ' is-revealed' : ''}`}>
                    <span className="sez-repeat" aria-hidden="true">{index + 1}</span>
                    <button type="button" className="sez-ar font-quran arabic-card-phrase prayer-line-audio"
                      disabled={!recitationRanges[index]}
                      title={!recitationRanges[index] ? noRecording : de ? 'Arabischen Abschnitt anhören' : 'Arapça parçayı dinle'}
                      aria-pressed={activeClip === `${index}-arabic`} onClick={() => playPart(index, 'arabic')}>
                      <span lang="ar" dir="rtl">{phrase.ar}</span>
                    </button>
                    <div className="sez-card-text">
                      <button type="button" className="sez-read prayer-line-audio"
                        disabled={!recitationRanges[index]}
                        title={!recitationRanges[index] ? noRecording : de ? 'Aussprache des Abschnitts anhören' : 'Parçanın okunuşunu dinle'}
                        aria-pressed={activeClip === `${index}-pronunciation`} onClick={() => playPart(index, 'pronunciation')}>
                        {de ? phrase.okunusDe : phrase.okunusTr}
                      </button>
                      <button type="button" className="sez-meaning prayer-line-audio"
                        disabled={!meaningRanges[index]}
                        title={!meaningRanges[index] ? noRecording : de ? 'Bedeutung des Abschnitts anhören' : 'Parçanın anlamını dinle'}
                        aria-pressed={activeClip === `${index}-meaning`} onClick={() => playPart(index, 'meaning')}>
                        {de ? phrase.meanDe : phrase.meanTr}
                      </button>
                      {!recitationRanges[index] && !meaningRanges[index] && <small className="sez-meaning">{noRecording}</small>}
                    </div>
                  </li>
                ))}
              </ol>
            )}
            {view === 'parts' && prayer.groups && (
              <div className="spr-pillars" role="group" aria-label={de ? 'Aufbau des Gebets' : 'Duanın bölümleri'}>
                <div className="spr-pillars-list">
                  {prayer.groups.map(group => (
                    <button key={group.id} type="button" aria-pressed={highlightedGroup === group.id}
                      className={`spr-pillar-chip${highlightedGroup === group.id ? ' is-active' : ''}`}
                      onClick={() => setHighlightedGroup(current => current === group.id ? null : group.id)}>
                      {de ? group.de : group.tr}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {footnote && <p className="spr-footnote">{footnote}</p>}
            {videoOpen && (
              <SiteVideoModal open src={assetUrl(prayer.audio.video)} title={title} lang={lang} initialSpeed={speed}
                segments={recitationRanges.flatMap((range, index) => range ? [{
                  key: prayer.phrases[index].id, label: de ? `${index + 1}. Abschnitt` : `${index + 1}. Parça`,
                  startSec: range[0], endSec: range[1],
                }] : [])}
                onClose={() => setVideoOpen(false)} />
            )}
          </LessonLayout>
        </div>
      </div>
      {!preview && <FocusNavigation stop={stopPlayback} />}
    </>
  );
}
