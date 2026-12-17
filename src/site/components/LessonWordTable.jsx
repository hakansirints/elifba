import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Shuffle } from 'lucide-react';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import { shuffle } from '../../data/alphabetData.js';
import { playAudioFile, stopCurrentAudio, sfx } from '../../utils/audioPlayer.js';
import FocusNavigation from './FocusNavigation.jsx';
import LessonLayout from './LessonLayout.jsx';
import ReadingCell from './ReadingCell.jsx';
import useLessonLetterSize from '../utils/useLessonLetterSize.js';
import '../styles/site-lesson-mixed.css';
import '../styles/site-lesson-fetha-words.css';

export default function LessonWordTable({
  title,
  originalRows,
  renderWord,
  packRowsOnMobile = false,
  wideWords = false,
  lang = 'tr',
  speed = 1,
  theme = 'aqua',
  effects = true,
  onLangChange,
  onThemeChange,
  onEffectsChange,
}) {
  const de = lang === 'de';
  const totalWords = originalRows.flat().length;
  const [rows, setRows] = useState(originalRows);
  const [checked, setChecked] = useState(() => new Set());
  const [speaking, setSpeaking] = useState(null);
  const speakTimer = useRef(null);
  const { size, controls } = useLessonLetterSize(de);

  useEffect(() => () => {
    clearTimeout(speakTimer.current);
    stopCurrentAudio();
  }, []);

  function playWord(item, key) {
    stopCurrentAudio();
    setChecked(previous => new Set(previous).add(key));
    setSpeaking(key);
    playAudioFile(item.audio, { label: item.word, speed, presentation: 'quiet' });
    clearTimeout(speakTimer.current);
    speakTimer.current = setTimeout(() => setSpeaking(null), 620);
  }

  function changeOrder(nextRows) {
    stopCurrentAudio();
    clearTimeout(speakTimer.current);
    setRows(nextRows);
    setChecked(new Set());
    setSpeaking(null);
    sfx.playStar();
  }

  function shuffleWords() {
    const words = shuffle(rows.flat());
    let offset = 0;
    changeOrder(originalRows.map(row => {
      const newRow = words.slice(offset, offset + row.length);
      offset += row.length;
      return newRow;
    }));
  }

  const resetLabel = de ? 'Originalreihenfolge' : 'Orijinal sıraya dön';
  const progressLabel = de ? 'gelesen' : 'okundu';
  const progress = (checked.size / totalWords) * 100;
  const tableClass = wideWords ? ' sfw-wide-table' : packRowsOnMobile ? ' sfw-reflow-table' : '';

  return (
    <>
      <div className={'sm-shell sfw-table-only' + tableClass}
        style={{ '--sm-ar-size': size + 'px', '--sfw-columns': originalRows[0].length }}>
        <div className="sm-container">
          <LessonLayout sectionId={1} lang={lang}
            title={title}
            description={de ? 'Erst selbst lesen, dann zum Anhören antippen' : 'Önce kendin oku, sonra kelimeye dokunup dinle'}
            settings={
              <SiteSettingsMenu lang={lang} theme={theme} effects={effects}
                fontSize={controls} onLangChange={onLangChange}
                onThemeChange={onThemeChange} onEffectsChange={onEffectsChange} />
            }
            actions={
              <div className="sm-tool-actions">
                <button type="button" className="sm-tool-btn" onClick={shuffleWords}>
                  <Shuffle size={14} aria-hidden="true" />
                  <span>{de ? 'Mischen' : 'Karıştır'}</span>
                </button>
                <button type="button" className="sm-tool-btn" aria-label={resetLabel} title={resetLabel}
                  onClick={() => changeOrder(originalRows)}>
                  <RotateCcw size={14} aria-hidden="true" />
                </button>
              </div>
            }
          >
            <div className="sm-progress-left" role="status">
              <span className="sm-progress-text">{checked.size} / {totalWords} {progressLabel}</span>
              <div className="sm-progress-track" aria-hidden="true">
                <div className="sm-progress-fill" style={{ width: progress + '%' }} />
              </div>
            </div>
            <div className="sm-stage">
              <div className="sm-table-wrap">
                {rows.map((row, rowIndex) => (
                  <div key={rowIndex} className="sm-table-row" dir="rtl">
                    {row.map((item, columnIndex) => {
                      const key = rowIndex + '-' + columnIndex;
                      return (
                        <ReadingCell key={item.id + '-' + columnIndex}
                          className={'sfw-table-cell font-quran' + (wideWords && item.span2 ? ' sfw-wide-cell' : '')}
                          done={checked.has(key)}
                          speaking={speaking === key} aria-label={item.word}
                          onClick={() => playWord(item, key)}>
                          <span lang="ar">{renderWord(item)}</span>
                        </ReadingCell>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </LessonLayout>
        </div>
      </div>
      <FocusNavigation />
    </>
  );
}
