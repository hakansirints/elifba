import React, { useEffect } from 'react';
import { Volume2 } from 'lucide-react';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import { playAudioFile, stopCurrentAudio } from '../../utils/audioPlayer.js';
import FocusNavigation from '../components/FocusNavigation.jsx';
import LessonLayout from '../components/LessonLayout.jsx';
import PrayerReadingStack from '../components/PrayerReadingStack.jsx';
import { SITE_PRAYERS } from '../data/siteEzanAmentuData.js';
import useLessonLetterSize from '../utils/useLessonLetterSize.js';
import '../styles/site-lesson-fetha.css';
import '../styles/site-lesson-rules.css';
import '../styles/site-lesson-ezan.css';
import '../styles/site-lesson-prayer.css';

const prayer = SITE_PRAYERS['ezan-duasi'];

export default function LessonEzanPrayerPage({ lang, speed, ...settings }) {
  const de = lang === 'de';
  const title = de ? prayer.titleDe : prayer.titleTr;
  const listen = de ? 'Bittgebet anhören' : 'Duayı Dinle';
  const meaning = de ? 'Bedeutung' : 'Anlamı';
  const listenMeaning = de ? 'Bedeutung anhören' : 'Anlamını Dinle';
  const { size, controls } = useLessonLetterSize(de);

  useEffect(() => stopCurrentAudio, []);

  function playPrayer() {
    playAudioFile(prayer.audio.arabic, { speed, label: title, presentation: 'activity' });
  }

  function playMeaning() {
    playAudioFile(de ? prayer.audio.meaningDe : prayer.audio.meaningTr, {
      speed, label: `${title} · ${meaning}`, presentation: 'activity',
    });
  }

  return (
    <>
      <div className="sf-shell" style={{ '--sf-ar-size': `${size}px` }}>
        <div className="sf-container">
          <LessonLayout sectionId={2} lang={lang} title={title}
            description={de ? prayer.noteDe : prayer.noteTr}
            settings={<SiteSettingsMenu {...settings} lang={lang} fontSize={controls} />}
            actions={
              <div className="sez-tools">
                <button type="button" className="sr-narrate-btn" aria-label={listen}
                  onClick={playPrayer}>
                  <Volume2 size={15} aria-hidden="true" /><span>{listen}</span>
                </button>
                <button type="button" className="sr-narrate-btn" aria-label={listenMeaning} onClick={playMeaning}>
                  <Volume2 size={15} aria-hidden="true" /><span>{meaning}</span>
                </button>
              </div>
            }>
            <PrayerReadingStack prayer={prayer} lang={lang}
              onListen={type => type === 'meaning' ? playMeaning() : playPrayer()} />
          </LessonLayout>
        </div>
      </div>
      <FocusNavigation />
    </>
  );
}
