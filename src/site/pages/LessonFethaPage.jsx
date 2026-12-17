import React from 'react';
import { Volume2 } from 'lucide-react';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import { playAudioFile, stopCurrentAudio } from '../../utils/audioPlayer.js';
import FocusNavigation from '../components/FocusNavigation.jsx';
import LessonLayout from '../components/LessonLayout.jsx';
import VowelRulesOverview from '../components/VowelRulesOverview.jsx';
import { SITE_ACTIVE_LESSONS } from '../data/siteCurriculum.js';
import { VOWEL_LESSONS } from '../data/siteVowelsData.js';
import useLessonLetterSize from '../utils/useLessonLetterSize.js';
import '../styles/site-lesson-rules.css';
import '../styles/site-lesson-fetha.css';

export default function LessonFethaPage({
  vowelKey = 'ustun',
  lang = 'tr',
  speed = 1,
  theme = 'aqua',
  effects = true,
  onLangChange,
  onThemeChange,
  onEffectsChange,
}) {
  const de = lang === 'de';
  const lesson = VOWEL_LESSONS[vowelKey];
  const entry = SITE_ACTIVE_LESSONS.find(item => item.route === '/ders/' + vowelKey);
  const title = de ? entry.nameDe : entry.nameTr;
  const { size, controls } = useLessonLetterSize(de);

  function playLetter(letter) {
    stopCurrentAudio();
    playAudioFile(letter.audio, { label: letter.char, speed, presentation: 'quiet' });
  }

  function playNarration() {
    stopCurrentAudio();
    playAudioFile(lesson.narration[lang] || lesson.narration.tr, {
      label: title + (de ? ' · Erklärung' : ' · Konu Anlatımı'),
      speed,
      presentation: 'activity',
    });
  }

  return (
    <>
      <div className="sf-shell" style={{ '--sr-ar-size': size + 'px' }}>
        <div className="sf-container">
          <LessonLayout
            sectionId={1}
            lang={lang}
            title={title}
            description={
              <>
                {de ? lesson.subDe : lesson.subTr}
                <span className="sf-vowel-mark" lang="ar" dir="rtl" aria-hidden="true">
                  {'◌' + lesson.markDisplay}
                </span>
              </>
            }
            settings={
              <SiteSettingsMenu lang={lang} theme={theme} effects={effects}
                fontSize={controls} onLangChange={onLangChange}
                onThemeChange={onThemeChange} onEffectsChange={onEffectsChange} />
            }
            actions={
              <button type="button" className="sr-narrate-btn" onClick={playNarration}>
                <Volume2 size={15} aria-hidden="true" />
                <span>{de ? 'Erklärung' : 'Konuyu Dinle'}</span>
              </button>
            }
          >
            <VowelRulesOverview de={de} lesson={lesson} playLetter={playLetter} />
          </LessonLayout>
        </div>
      </div>
      <FocusNavigation />
    </>
  );
}
