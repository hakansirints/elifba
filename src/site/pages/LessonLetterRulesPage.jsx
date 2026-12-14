import FocusNavigation, { useFocusSteps } from '../components/FocusNavigation.jsx';
import { useLessonState } from '../utils/lessonState.js';
import React, { useMemo, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { LETTERS, THICK_IDS, LISP_IDS, NON_JOIN_IDS, letterById } from '../../data/alphabetData.js';
import { playAudioFile, stopCurrentAudio } from '../../utils/audioPlayer.js';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import '../styles/site-lesson-rules.css';

const SIZE_MIN = 26;
const SIZE_MAX = 54;
const SIZE_STEP = 4;
const SIZE_DEFAULT = 40;
const SIZE_KEY = 'elifba_site_letters_size_v1';

const PAGE15_NARRATION = {
  tr: 'assets/audio/turkish/turkce_16.mp3',
  de: 'assets/audio/german/almanca_15.mp3',
};

const NON_JOIN_DEMOS = {
  1: { right: 'بَـا', left: 'ا ب' },
  8: { right: 'بَـد', left: 'د ب' },
  9: { right: 'بَـذ', left: 'ذ ب' },
  10: { right: 'بَـر', left: 'ر ب' },
  11: { right: 'بَـز', left: 'ز ب' },
  26: { right: 'بَـو', left: 'و ب' },
};

function loadTileSize() {
  try {
    const n = Number(window.localStorage?.getItem(SIZE_KEY));
    if (Number.isFinite(n) && n >= SIZE_MIN && n <= SIZE_MAX) return n;
  } catch {
    // Ignore storage errors
  }
  return SIZE_DEFAULT;
}

export default function LessonLetterRulesPage({
  lang = 'tr',
  speed = 1,
  theme = 'aqua',
  effects = true,
  onLangChange,
  onThemeChange,
  onEffectsChange,
}) {
  const de = lang === 'de';
  const { step, flow } = useFocusSteps({ steps: 5 });
  const [arSize, setArSize] = useState(() => loadTileSize());
  const [selectedNonJoinId, setSelectedNonJoinId] = useLessonState('selectedNonJoinId', 8); // Dâl (د)
  const [summaryFilter, setSummaryFilter] = useLessonState('summaryFilter', 'all');

  // Diyanet / DITIB kaynak verisinden doğrudan çekilen harf grupları
  const lam = letterById(23);
  const elif = letterById(1);
  const lamelif = letterById(28);
  const ra = letterById(10);
  const thickLetters = useMemo(() => THICK_IDS.map((id) => letterById(id)).filter(Boolean), []);
  const lispLetters = useMemo(() => LISP_IDS.map((id) => letterById(id)).filter(Boolean), []);
  const nonJoinLetters = useMemo(() => NON_JOIN_IDS.map((id) => letterById(id)).filter(Boolean), []);
  const alphabet28 = useMemo(() => LETTERS.filter((l) => l.id !== 28), []);

  const playLetter = (letter) => {
    if (!letter?.audio) return;
    stopCurrentAudio();

    playAudioFile(letter.audio, {
      label: letter.char,
      speed,
      presentation: 'quiet',
    });
  };

  const playNarration = () => {
    stopCurrentAudio();
    const audioPath = PAGE15_NARRATION[lang] || PAGE15_NARRATION.tr;
    const label = de
      ? 'Kur’an-Buchstaben · Erklärung'
      : 'Kur’an Harfleri · Konu Anlatımı';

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

  const activeNonJoinDemo = NON_JOIN_DEMOS[selectedNonJoinId] || NON_JOIN_DEMOS[8];

  const miniTileClass = (letter) => {
    const cls = ['sr-mini-tile', 'font-quran'];
    if (summaryFilter === 'all') return cls.join(' ');
    if (summaryFilter === 'thick' && letter.kind === 'thick') {
      cls.push('is-lit-red');
    } else if (summaryFilter === 'lisp' && letter.lisp) {
      cls.push('is-lit-blue');
    } else if (summaryFilter === 'ra' && letter.kind === 'variable') {
      cls.push('is-lit-green');
    } else if (summaryFilter === 'nonjoin' && letter.nonJoin) {
      cls.push('is-lit-gold');
    } else {
      cls.push('is-dim');
    }
    return cls.join(' ');
  };

  return (<>
    <div className="sr-shell" style={{ '--sr-ar-size': `${arSize}px` }}>
      <div className="sr-container">
        {/* Top Lesson Bar */}
        <header className="sr-header">
          <div className="sr-head-left">

            <div className="sr-titles">
              <h1>{de ? 'Kur’an-Buchstaben · Regeln' : 'Kur’an Harfleri · Harf Kuralları'}</h1>
              <span>
                {de
                  ? '2. Lektion · Schritt für Schritt lernen'
                  : '2. Ders · Adım adım harf kuralları'}
              </span>
            </div>
          </div>

          <div className="sr-head-right">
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

        {/* Main Single-Focus Stage */}
        <section key={step} className="sr-stage" aria-live="polite">
          {step === 0 && (
            <>
              <div className="sr-stage-head">
                <span className="sr-eyebrow">
                  {de ? '1. Regel · Das Alphabet' : '1. Kural · Alfabe'}
                </span>
                <h2>
                  {de
                    ? 'Das Koran-Alphabet besteht aus 28 Buchstaben'
                    : 'Kur’an-ı Kerîm Alfabesi 28 Harften Oluşur'}
                </h2>
                <p>
                  {de
                    ? 'Das لا ist kein eigenständiger Buchstabe, sondern aus ل und ا zusammengesetzt.'
                    : 'لا kendi başına bir harf olmayıp ل ve ا harflerinin birleştirilmesinden oluşur.'}
                </p>
              </div>

              <div className="sr-equation" dir="rtl">
                {lam && (
                  <button
                    type="button"
                    className="sr-big-tile"
                    aria-label={lam.char}
                    onClick={() => playLetter(lam)}
                  >
                    <span className="sr-ar font-quran" lang="ar">{lam.char}</span>
                  </button>
                )}
                <span className="sr-eq-op" aria-hidden="true">+</span>
                {elif && (
                  <button
                    type="button"
                    className="sr-big-tile"
                    aria-label={elif.char}
                    onClick={() => playLetter(elif)}
                  >
                    <span className="sr-ar font-quran" lang="ar">{elif.char}</span>
                  </button>
                )}
                <span className="sr-eq-op" aria-hidden="true">=</span>
                {lamelif && (
                  <button
                    type="button"
                    className="sr-big-tile is-result"
                    aria-label={lamelif.char}
                    onClick={() => playLetter(lamelif)}
                  >
                    <span className="sr-ar font-quran" lang="ar">{lamelif.char}</span>
                  </button>
                )}
              </div>

              <p className="sr-tip-line">
                {de
                  ? 'Tippe auf alle drei Karten und höre dir die Originalaufnahme an.'
                  : 'Üç harf kutusuna da dokunup orijinal seslerini dinle.'}
              </p>
            </>
          )}

          {step === 1 && (
            <>
              <div className="sr-stage-head">
                <span className="sr-eyebrow is-red">
                  {de ? '2. Regel · Dunkel & Hell' : '2. Kural · Kalın & İnce'}
                </span>
                <h2>
                  {de
                    ? '7 Dunkle Buchstaben & der besondere Buchstabe ر'
                    : '7 Kalın Harf ve Özel ر Harfi'}
                </h2>
                <p>
                  {de
                    ? '7 Buchstaben haben eine dunkle Aussprache. Der Buchstabe ر wird je nach Vokalisation dunkel oder hell ausgesprochen. Alle anderen 20 Buchstaben sind hell.'
                    : '28 harften kırmızı renkte olan 7 tanesi kalın, yeşil renkte olan ر harfi aldığı harekeye göre kalın ya da ince sesle okunur. Diğer 20 harf ise ince okunur.'}
                </p>
              </div>

              <div className="sr-thick-box">
                <span className="sr-box-label">
                  {de ? '7 Dunkle Buchstaben' : '7 Kalın Harf'}
                </span>
                <div className="sr-letter-row" dir="rtl">
                  {thickLetters.map((letter) => (
                    <button
                      key={letter.id}
                      type="button"
                      className="sr-letter-tile is-red"
                      aria-label={letter.char}
                      onClick={() => playLetter(letter)}
                    >
                      <span className="sr-ar font-quran" lang="ar">{letter.char}</span>
                    </button>
                  ))}
                </div>
              </div>

              {ra && (
                <div className="sr-ra-card">
                  <button
                    type="button"
                    className="sr-ra-btn font-quran"
                    lang="ar"
                    dir="rtl"
                    onClick={() => playLetter(ra)}
                    aria-label={ra.char}
                  >
                    {ra.char}
                  </button>
                  <div className="sr-ra-copy">
                    <strong>
                      {de ? 'Besonderer Buchstabe: ر' : 'Özel Harf: ر'}
                    </strong>
                    <span>
                      {de
                        ? 'Wird je nach Vokalisation dunkel oder hell ausgesprochen.'
                        : 'Aldığı harekeye göre bazen kalın, bazen ince okunur.'}
                    </span>
                  </div>
                </div>
              )}
            </>
          )}

          {step === 2 && (
            <>
              <div className="sr-stage-head">
                <span className="sr-eyebrow is-blue">
                  {de ? '3. Regel · Lispellaute' : '3. Kural · Peltek Harfler'}
                </span>
                <h2>
                  {de
                    ? 'Im Koran-Alphabet gibt es 3 Lispellaute'
                    : 'Kur’an Alfabesinde 3 Peltek Harf Vardır'}
                </h2>
                <p>
                  {de
                    ? 'Bei diesen drei Buchstaben berührt die Zungenspitze leicht die vorderen Schneidezähne. Der Buchstabe ظ ist sowohl dunkel als auch ein Lispellaut.'
                    : 'Bu üç harf okunurken dil ucu ön dişlerin arasına hafifçe değdirilir. ظ harfi hem kalın hem de peltek okunur.'}
                </p>
              </div>

              <div className="sr-lisp-grid" dir="rtl">
                {lispLetters.map((letter) => {
                  const isBoth = letter.kind === 'thick';
                  return (
                    <button
                      key={letter.id}
                      type="button"
                      className={`sr-lisp-card ${isBoth ? 'is-both' : ''}`}
                      aria-label={letter.char}
                      onClick={() => playLetter(letter)}
                    >
                      <span className="sr-ar font-quran" lang="ar">{letter.char}</span>
                      <span className="sr-lisp-tag">
                        {isBoth
                          ? de
                            ? 'Dunkel + Lispelnd'
                            : 'Kalın + Peltek'
                          : de
                            ? 'Hell & Lispelnd'
                            : 'İnce Peltek'}
                      </span>
                    </button>
                  );
                })}
              </div>

              <p className="sr-tip-line">
                {de
                  ? 'Höre alle drei Lispellaute nacheinander an und vergleiche ihren Klang.'
                  : 'Üç peltek harfi sırayla dinle ve ses farklarını keşfet.'}
              </p>
            </>
          )}

          {step === 3 && (
            <>
              <div className="sr-stage-head">
                <span className="sr-eyebrow is-gold">
                  {de ? '4. Regel · Verbindung' : '4. Kural · Birleşmeyen Harfler'}
                </span>
                <h2>
                  {de
                    ? '6 Buchstaben verbinden sich nicht mit dem folgenden'
                    : 'Kendinden Sonra Birleşmeyen 6 Harf'}
                </h2>
                <p>
                  {de
                    ? 'Alle anderen Buchstaben verbinden sich nach beiden Seiten. Diese 6 Buchstaben verbinden sich nur nach rechts — niemals mit dem Buchstaben danach.'
                    : 'Tüm harfler kendinden sonra gelen harfle birleşir. Ancak bu 6 harf sağından birleşir, kendinden sonra gelen (soldaki) harflerle birleşmez.'}
                </p>
              </div>

              <div className="sr-letter-row" dir="rtl">
                {nonJoinLetters.map((letter) => {
                  const isSelected = letter.id === selectedNonJoinId;
                  return (
                    <button
                      key={letter.id}
                      type="button"
                      className={`sr-letter-tile is-gold ${isSelected ? 'is-selected-gold' : ''}`}
                      aria-pressed={isSelected}
                      aria-label={letter.char}
                      onClick={() => {
                        setSelectedNonJoinId(letter.id);
                        playLetter(letter);
                      }}
                    >
                      <span className="sr-ar font-quran" lang="ar">{letter.char}</span>
                    </button>
                  );
                })}
              </div>

              <div className="sr-join-demo">
                <div className="sr-demo-box is-yes">
                  <span className="sr-demo-label">
                    {de ? 'Rechts verbunden ✓' : 'Sağdan birleşir ✓'}
                  </span>
                  <span className="sr-demo-word font-quran" lang="ar" dir="rtl">
                    {activeNonJoinDemo.right}
                  </span>
                </div>
                <div className="sr-demo-box is-no">
                  <span className="sr-demo-label">
                    {de ? 'Nach links getrennt ✕' : 'Soldan birleşmez ✕'}
                  </span>
                  <span className="sr-demo-word font-quran" lang="ar" dir="rtl">
                    {activeNonJoinDemo.left}
                  </span>
                </div>
              </div>

              <p className="sr-tip-line">
                {de
                  ? 'Tippe oben auf einen der 6 Buchstaben, um sein Beispiel zu sehen.'
                  : 'Yukarıdaki 6 harften birini seçerek birleşme örneğini canlı incele.'}
              </p>
            </>
          )}

          {step === 4 && (
            <>
              <div className="sr-stage-head">
                <span className="sr-eyebrow">
                  {de ? '5. Schritt · Übersicht' : '5. Adım · Canlı Özet'}
                </span>
                <h2>
                  {de
                    ? 'Alle 4 Regeln im 28-Buchstaben-Alphabet'
                    : 'Öğrendiğin 4 Kuralı 28 Harfte Canlı Gör'}
                </h2>
                <p>
                  {de
                    ? 'Wähle unten eine Regel aus, um die passenden Buchstaben sofort hervorzuheben.'
                    : 'Aşağıdan bir kural seçerek ilgili harflerin 28 harflik alfabede nasıl öne çıktığını gör.'}
                </p>
              </div>

              <div className="sr-filter-row" role="group" aria-label={de ? 'Regelfilter' : 'Kural filtresi'}>
                {[
                  ['all', de ? 'Alle (28)' : 'Tümü (28)'],
                  ['thick', de ? 'Dunkel (7)' : 'Kalın (7)'],
                  ['lisp', de ? 'Lispelnd (3)' : 'Peltek (3)'],
                  ['ra', 'ر (1)'],
                  ['nonjoin', de ? 'Nicht verb. (6)' : 'Birleşmeyen (6)'],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    className={`sr-filter-btn ${summaryFilter === key ? 'is-active' : ''}`}
                    aria-pressed={summaryFilter === key}
                    onClick={() => setSummaryFilter(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="sr-mini-grid" dir="rtl" role="list">
                {alphabet28.map((letter) => (
                  <button
                    key={letter.id}
                    type="button"
                    role="listitem"
                    className={miniTileClass(letter)}
                    aria-label={letter.char}
                    onClick={() => playLetter(letter)}
                  >
                    <span lang="ar">{letter.char}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </section>

      </div>
    </div>
    <FocusNavigation flow={flow} />
  </>);
}
