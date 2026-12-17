import React from 'react';
import { Volume2 } from 'lucide-react';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import { playAudioFile, stopCurrentAudio } from '../../utils/audioPlayer.js';
import FocusNavigation from '../components/FocusNavigation.jsx';
import LessonLayout from '../components/LessonLayout.jsx';
import LessonWordTable from '../components/LessonWordTable.jsx';
import { highlightArabicClusters } from '../components/LessonWordHighlight.jsx';
import { Rule } from '../components/LetterRulesOverview.jsx';
import { SITE_ACTIVE_LESSONS } from '../data/siteCurriculum.js';
import { CEZIM_NARRATION, CEZIM_TRIO_ROWS, CEZIM_THIN_COMPARE_IDS, CEZIM_THICK_COMPARE_IDS, CEZIM_WORD_ROWS } from '../data/siteCezimData.js';
import { SEDDE_NARRATION, SEDDE_TRIO_ROWS, SEDDE_CEZIM_PAIRS, SEDDE_EXAMPLE_AUDIO, SEDDE_WORD_ROWS } from '../data/siteSeddeData.js';
import { useLessonState } from '../utils/lessonState.js';
import useLessonLetterSize from '../utils/useLessonLetterSize.js';
import '../styles/site-lesson-rules.css';
import '../styles/site-lesson-fetha.css';
import '../styles/site-lesson-med.css';
import '../styles/site-lesson-reading-sign.css';

const cezimSamples = new Map(CEZIM_TRIO_ROWS.flat().filter(item => !item.placeholder).map(item => [item.id, item]));
const topics = {
  cezim: {
    mark: 'ْ', rows: CEZIM_WORD_ROWS, narration: CEZIM_NARRATION,
    sample: cezimSamples.values().next().value,
    description: ['Harfleri yeni bir ses eklemeden birbirine bağlar', 'Verbindet Buchstaben ohne zusätzlichen Vokal'],
    intro: ['Harf üzerine konan küçük yuvarlak işarettir. Cezimli harfin kendi ünlüsü yoktur.', 'Der kleine Kreis steht über dem Buchstaben. Der Buchstabe hat keinen eigenen Vokal.'],
    formula: ['اَ', 'بْ', 'اَبْ'],
    formulaCopy: ['Harekeli harfi ve cezimli harfi bir ses kümesi olarak oku.', 'Lies den vokalisierten Buchstaben zusammen mit dem Buchstaben mit Dschezm.'],
    compare: ['İnce ve kalın sesleri dinle', 'Helle und dunkle Laute hören'],
    compareCopy: ['Her ses kartında üç örnek var. İnce ve kalın harfin sesi nasıl kapattığına dikkat et.', 'Jede Klangkarte enthält drei Beispiele. Achte auf den Unterschied zwischen hellen und dunklen Lauten.'],
    reminder: ['Cezimli harfi bir kez oku. Sonuna yeni bir ünlü ekleme.', 'Lies den Buchstaben mit Dschezm einmal und füge am Ende keinen Vokal hinzu.'],
  },
  sedde: {
    mark: 'ّ', rows: SEDDE_WORD_ROWS, narration: SEDDE_NARRATION,
    sample: SEDDE_TRIO_ROWS.flat().find(item => !item.placeholder),
    description: ['Aynı harfi iki kez okutur', 'Verdoppelt den Laut eines Buchstabens'],
    intro: ['Harfin üzerine konur. İlk okunuşta harf önceki sese bağlanır, ikincide kendi harekesiyle okunur.', 'Das Zeichen steht über dem Buchstaben. Beim ersten Mal bindet man ihn an den vorherigen Laut, beim zweiten liest man seinen eigenen Vokal.'],
    formula: ['جَلْ', 'لَ', 'جَلَّ'],
    formulaAudio: SEDDE_EXAMPLE_AUDIO,
    formulaCopy: ['Aynı Lâm harfi yazıda bir kez görünür, okurken iki kez duyulur.', 'Lam steht einmal im Schriftbild, wird aber zweimal gelesen.'],
    compare: ['Cezim ile Şedde farkını dinle', 'Dschezm und Schedde vergleichen'],
    compareCopy: ['Her çiftte iki ses kartını sırayla dinle. Cezimde harf bir kez, şeddede iki kez okunur.', 'Höre beide Klangkarten eines Paars an. Dschezm liest man einfach, Schedde doppelt.'],
    reminder: ['İlk okunuş cezimli gibi bağlanır. İkinci okunuşta harfin harekesini seslendir.', 'Verbinde den ersten Laut wie bei Dschezm und lies den zweiten mit seinem Vokal.'],
  },
};

function markWord(word, mark) {
  return highlightArabicClusters(word, cluster => cluster.includes(mark));
}

function SignTheory({ topic, title, lang = 'tr', speed = 1, theme, effects,
  onLangChange, onThemeChange, onEffectsChange }) {
  const de = lang === 'de';
  const language = de ? 1 : 0;
  const { size, controls } = useLessonLetterSize(de);
  const [expanded, setExpanded] = useLessonState('expandedReadingSignRule', 1);
  const { mark, sample } = topic;
  const [first, second, result] = topic.formula;
  const sedde = topic === topics.sedde;

  function ruleState(number) {
    return { number, expanded: expanded === number, onToggle: () => setExpanded(current => current === number ? null : number) };
  }

  function play(audio, label, presentation = 'quiet') {
    stopCurrentAudio();
    playAudioFile(audio, { label, presentation, speed });
  }

  function tile(id, words, audio, sign = mark) {
    return (
      <button key={id} type="button" className="rules-letter font-quran" dir="rtl" lang="ar"
        onClick={() => play(audio, words.join(' · '))}>
        <span>{markWord(words.join(' '), sign)}</span>
      </button>
    );
  }

  return (
    <>
      <div className="sf-shell med-theory reading-sign-theory" style={{ '--sr-ar-size': size + 'px' }}>
        <div className="sf-container">
          <LessonLayout sectionId={1} lang={lang} title={title}
            description={<><span>{topic.description[language]}</span><span className="med-sign font-quran" lang="ar" aria-hidden="true">ـ{mark}</span></>}
            settings={<SiteSettingsMenu {...{ lang, theme, effects, onLangChange, onThemeChange, onEffectsChange }} fontSize={controls} />}
            actions={
              <button type="button" className="sr-narrate-btn" aria-label={de ? 'Erklärung anhören' : 'Konuyu Dinle'}
                onClick={() => play(topic.narration[lang] || topic.narration.tr, title, 'activity')}>
                <Volume2 size={15} aria-hidden="true" />
                <span>{de ? 'Erklärung' : 'Konuyu Dinle'}</span>
              </button>
            }>
            <div className="rules-overview med-rules reading-sign-rules" data-wide-comparison={sedde || undefined}>
              <Rule {...ruleState(1)} title={de ? 'Was macht das Zeichen?' : 'İşaret ne işe yarar?'} description={topic.intro[language]}>
                <div className="rules-letters" dir="rtl">{tile(sample.id, sample.trio, sample.audio)}</div>
              </Rule>
              <Rule {...ruleState(2)} title={de ? 'Wie wird es gelesen?' : 'Nasıl okunur?'} description={topic.formulaCopy[language]}>
                <div className="med-equation" dir="rtl">
                  <span className="font-quran" lang="ar">{first}</span>
                  <span aria-hidden="true">+</span>
                  <span className="font-quran" lang="ar">{second}</span>
                  <span aria-hidden="true">=</span>
                  {topic.formulaAudio ? tile('formula', [result], topic.formulaAudio) :
                    <span className="font-quran is-result" lang="ar"><span>{markWord(result, mark)}</span></span>}
                </div>
              </Rule>
              <Rule {...ruleState(3)} title={topic.compare[language]} description={topic.compareCopy[language]}>
                {sedde ? (
                  <div className="reading-sign-pairs">
                    {SEDDE_CEZIM_PAIRS.map(pair => (
                      <div className="reading-sign-pair" key={pair.id}>
                        <div><small>{de ? 'Dschezm' : 'Cezim'}</small>{tile(pair.id + '-c', pair.cezimTrio, pair.cezimAudio, topics.cezim.mark)}</div>
                        <div><small>{de ? 'Schedde' : 'Şedde'}</small>{tile(pair.id + '-s', pair.seddeTrio, pair.seddeAudio)}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="med-samples">
                    {[[de ? 'Hell' : 'İnce', CEZIM_THIN_COMPARE_IDS], [de ? 'Dunkel' : 'Kalın', CEZIM_THICK_COMPARE_IDS]].map(([label, ids]) => (
                      <div key={label}>
                        <strong>{label}</strong>
                        <div className="rules-letters" dir="rtl">
                          {ids.map(id => cezimSamples.get(id)).map(item => tile(item.id, item.trio, item.audio))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Rule>
              <Rule {...ruleState(4)} title={de ? 'Beim Lesen beachten' : 'Okurken dikkat et'} description={topic.reminder[language]} />
            </div>
          </LessonLayout>
        </div>
      </div>
      <FocusNavigation />
    </>
  );
}

export default function LessonReadingSignPage({ sign, practice, ...props }) {
  const topic = topics[sign];
  const route = '/ders/' + sign + (practice ? '/ornekler' : '');
  const entry = SITE_ACTIVE_LESSONS.find(item => item.route === route);
  const title = props.lang === 'de' ? entry.nameDe : entry.nameTr;
  if (practice) {
    return <LessonWordTable {...props} title={title} originalRows={topic.rows}
      renderWord={item => markWord(item.word, topic.mark)} packRowsOnMobile />;
  }
  return <SignTheory {...props} topic={topic} title={title} />;
}
