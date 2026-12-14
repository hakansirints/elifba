import LessonLayout from '../components/LessonLayout.jsx';
import ReadingCell from '../components/ReadingCell.jsx';
import FocusNavigation from '../components/FocusNavigation.jsx';
import ContentProgress from '../components/ContentProgress.jsx';
import { useLessonState } from '../utils/lessonState.js';
import React, { useEffect, useRef, useState } from 'react';
import { Shuffle } from 'lucide-react';
import { BOOK_ROWS, letterById, shuffle } from '../../data/alphabetData.js';
import { playAudioFile, stopCurrentAudio, sfx } from '../../utils/audioPlayer.js';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import '../styles/site-lesson-rules.css';
import '../styles/site-lesson-mixed.css';

const SIZE_MIN = 26;
const SIZE_MAX = 54;
const SIZE_STEP = 4;
const SIZE_DEFAULT = 40;
const SIZE_KEY = 'elifba_site_letters_size_v1';
const ROW_SIZE = BOOK_ROWS[0].length;

function loadTileSize() {
  try {
    const n = Number(window.localStorage?.getItem(SIZE_KEY));
    if (Number.isFinite(n) && n >= SIZE_MIN && n <= SIZE_MAX) return n;
  } catch {
    // Ignore storage errors
  }
  return SIZE_DEFAULT;
}

export default function LessonMixedReadingPage({
  lang = 'tr',
  speed = 1,
  theme = 'aqua',
  effects = true,
  onLangChange,
  onThemeChange,
  onEffectsChange,
}) {
  const de = lang === 'de';
  const [rows, setRows] = useLessonState('rows', () => BOOK_ROWS.map((r) => [...r]));
  const [checkedKeys, setCheckedKeys] = useLessonState('checkedKeys', () => new Set());
  const [speakingKey, setSpeakingKey] = useState(null);
  const [shuffleCount, setShuffleCount] = useState(0);
  const [arSize, setArSize] = useState(() => loadTileSize());

  const speakTimerRef = useRef(null);

  const stopPlayback = () => {
    clearTimeout(speakTimerRef.current);
    setSpeakingKey(null);
    stopCurrentAudio();
  };

  useEffect(() => () => {
    clearTimeout(speakTimerRef.current);
    stopCurrentAudio();
  }, []);

  const playCell = (key, letter) => {
    stopPlayback();
    setCheckedKeys(previous => previous.has(key) ? previous : new Set(previous).add(key));
    setSpeakingKey(key);
    playAudioFile(letter.audio, { label: letter.char, speed, presentation: 'quiet' });
    speakTimerRef.current = setTimeout(() => setSpeakingKey(null), 520);
  };

  const handleShuffle = () => {
    stopPlayback();
    const mixed = shuffle(rows.flat());
    setRows(BOOK_ROWS.map((_, row) => mixed.slice(row * ROW_SIZE, (row + 1) * ROW_SIZE)));
    setCheckedKeys(new Set());
    setShuffleCount(count => count + 1);
    sfx.playStar();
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

  const letters = rows.flat();
  const colorClass = letter => {
    if (letter.lisp) return letter.kind === 'thick' ? 'mixed-glyph-both' : 'mixed-glyph-lisp';
    if (letter.kind === 'thick') return 'sm-ar-thick';
    if (letter.kind === 'variable') return 'sm-ar-ra';
    return '';
  };

  return (<>
    <div className="sm-shell" style={{ '--sm-ar-size': `${arSize}px` }}>
      <div className="sm-container">
        <LessonLayout
          sectionId={1}
          lang={lang}
          title={de ? 'Gemischtes Lesen' : 'Karışık Okuma'}
          description={de ? 'Erst selbst lesen, dann zum Prüfen antippen' : 'Önce kendin oku, sonra harfe dokunup sesle kontrol et'}
          inlineDescription
          settings={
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
          }
        >
          <div className="mixed-reading-toolbar">
            <ContentProgress
              value={checkedKeys.size}
              total={letters.length}
              suffix={de ? 'geprüft' : 'sesle kontrol edildi'}
            />
            <button type="button" className="sm-tool-btn" onClick={handleShuffle}>
              <Shuffle size={14} aria-hidden="true" />
              {de ? 'Mischen' : 'Karıştır'}
            </button>
          </div>
          <div className="mixed-reading-board">
            <div className="mixed-reading-grid" dir="rtl" role="group"
              aria-label={de ? 'Von rechts nach links lesen' : 'Harfleri sağdan sola oku'}>
              {letters.map((id, index) => {
                const letter = letterById(id);
                const key = `${Math.floor(index / ROW_SIZE)}-${index % ROW_SIZE}`;
                return (
                  <ReadingCell
                    key={key}
                    className="mixed-reading-cell"
                    done={checkedKeys.has(key)}
                    speaking={speakingKey === key}
                    aria-label={letter.char}
                    onClick={() => playCell(key, letter)}
                  >
                    <span
                      key={shuffleCount}
                      className={`mixed-reading-glyph font-quran ${colorClass(letter)}${shuffleCount ? ' is-shuffled' : ''}`}
                      lang="ar"
                    >
                      {letter.char}
                    </span>
                  </ReadingCell>
                );
              })}
            </div>
          </div>
        </LessonLayout>
      </div>
    </div>
    <FocusNavigation stop={stopPlayback} />
  </>);
}
