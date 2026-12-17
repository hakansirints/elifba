import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, Shuffle } from 'lucide-react';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import { shuffle } from '../../data/alphabetData.js';
import { playAudioFile, stopCurrentAudio, sfx } from '../../utils/audioPlayer.js';
import FocusNavigation from './FocusNavigation.jsx';
import LessonLayout from './LessonLayout.jsx';
import ReadingCell from './ReadingCell.jsx';
import useLessonLetterSize from '../utils/useLessonLetterSize.js';
import '../styles/site-lesson-mixed.css';
import '../styles/site-lesson-fetha-words.css';

function readingGroupSize() {
  if (window.matchMedia('(orientation: landscape) and (max-height: 520px)').matches) return 6;
  return window.matchMedia('(max-width: 700px)').matches ? 8 : 12;
}

function fitReadingWords(table) {
  const words = [...table.querySelectorAll('.sfw-word-ink')];
  for (const word of words) word.style.removeProperty('--sfw-word-scale');

  const naturalWidths = words.map(word => word.getBoundingClientRect().width);
  const layout = getComputedStyle(table);
  const tracks = layout.display === 'grid' ? layout.gridTemplateColumns.split(' ') : [];
  const allowSpan = tracks.length > 1 && window.matchMedia('(orientation: portrait) and (max-width: 1024px)').matches;
  const cells = words.map(word => word.closest('.sfw-table-cell'));
  const insets = allowSpan ? cells.map(cell => {
    const style = getComputedStyle(cell);
    return parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) +
      parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth);
  }) : [];
  for (const [index, cell] of cells.entries()) {
    cell.toggleAttribute('data-wide-reading-word', allowSpan && naturalWidths[index] > parseFloat(tracks[0]) - insets[index]);
  }

  const availableWidths = words.map(word => word.parentElement.clientWidth);
  for (const [index, word] of words.entries()) {
    const width = naturalWidths[index];
    if (width > availableWidths[index] - 2 && availableWidths[index] > 4) {
      word.style.setProperty('--sfw-word-scale', (availableWidths[index] - 2) / width);
    }
  }
}

export default function LessonWordTable({
  title,
  originalRows,
  renderWord,
  packRowsOnMobile = false,
  wideWords = false,
  groupedReading = false,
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
  const [showAll, setShowAll] = useState(false);
  const [groupAnchor, setGroupAnchor] = useState(0);
  const [groupSize, setGroupSize] = useState(() => groupedReading ? readingGroupSize() : 12);
  const speakTimer = useRef(null);
  const table = useRef(null);
  const { size, controls } = useLessonLetterSize(de);
  const groupIndex = Math.floor(groupAnchor / groupSize);
  const groupCount = Math.ceil(totalWords / groupSize);
  const showingGroups = groupedReading && !showAll;
  const firstInGroup = groupIndex * groupSize;
  const visibleRows = showingGroups ? [rows.flat().slice(firstInGroup, firstInGroup + groupSize)] : rows;

  useEffect(() => () => {
    clearTimeout(speakTimer.current);
    stopCurrentAudio();
  }, []);

  useEffect(() => {
    if (!groupedReading) return;
    const update = () => setGroupSize(readingGroupSize());
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [groupedReading]);

  useLayoutEffect(() => {
    const grid = table.current;
    let active = true;
    let width = grid.clientWidth;
    const fit = () => { if (active) fitReadingWords(grid); };
    const observer = new ResizeObserver(() => {
      if (width === grid.clientWidth) return;
      width = grid.clientWidth;
      fit();
    });
    observer.observe(grid);
    window.addEventListener('resize', fit);
    document.fonts.ready.then(fit);
    fit();
    return () => {
      active = false;
      observer.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, [rows, firstInGroup, groupSize, showingGroups, size]);

  function stopWord() {
    stopCurrentAudio();
    clearTimeout(speakTimer.current);
    setSpeaking(null);
  }

  function playWord(item) {
    stopWord();
    setChecked(previous => new Set(previous).add(item.id));
    setSpeaking(item.id);
    playAudioFile(item.audio, { label: item.word, speed, presentation: 'quiet' });
    speakTimer.current = setTimeout(() => setSpeaking(null), 620);
  }

  function moveGroup(index) {
    stopWord();
    setGroupAnchor(index * groupSize);
    table.current?.closest('.lesson-content-card')?.scrollTo({ top: 0 });
  }

  function changeOrder(nextRows) {
    moveGroup(0);
    setRows(nextRows);
    setChecked(new Set());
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
  const layoutClass = showingGroups ? ' sfw-grouped-table' : groupedReading ? '' : ' sfw-roomy-table';

  return (
    <>
      <div className={'sm-shell sfw-table-only' + tableClass + layoutClass}
        style={{ '--sm-ar-size': size + 'px', '--sfw-columns': originalRows[0].length, '--sfw-rows': originalRows.length }}>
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
            <div className="sfw-reading-tools">
              <div className="sm-progress-left" role="status">
                <span className="sm-progress-text">{checked.size} / {totalWords} {progressLabel}</span>
                <div className="sm-progress-track" aria-hidden="true">
                  <div className="sm-progress-fill" style={{ width: progress + '%' }} />
                </div>
              </div>
              {groupedReading && (
                <div className="sfw-group-controls" role="group" aria-label={de ? 'Leseansicht' : 'Okuma görünümü'}>
                  {showingGroups && (
                    <>
                      <button type="button" className="sm-tool-btn" aria-label={de ? 'Vorherige Gruppe' : 'Önceki grup'}
                        disabled={groupIndex === 0} onClick={() => moveGroup(groupIndex - 1)}>
                        <ChevronLeft size={17} aria-hidden="true" />
                      </button>
                      <span className="sfw-group-status" aria-live="polite">
                        {de ? 'Gruppe' : 'Grup'} {groupIndex + 1} / {groupCount}
                      </span>
                      <button type="button" className="sm-tool-btn" aria-label={de ? 'Nächste Gruppe' : 'Sonraki grup'}
                        disabled={groupIndex === groupCount - 1} onClick={() => moveGroup(groupIndex + 1)}>
                        <ChevronRight size={17} aria-hidden="true" />
                      </button>
                    </>
                  )}
                  <button type="button" className="sm-tool-btn" onClick={() => { stopWord(); setShowAll(!showAll); }}>
                    {showingGroups ? (de ? 'Alle Beispiele' : 'Tüm örnekler') : (de ? 'Gruppenansicht' : 'Gruplu görünüm')}
                  </button>
                </div>
              )}
            </div>
            <div className="sm-stage">
              <div className="sm-table-wrap" ref={table}>
                {visibleRows.map((row, rowIndex) => (
                  <div key={rowIndex} className="sm-table-row" dir="rtl">
                    {row.map(item => (
                      <ReadingCell key={item.id}
                        className={'sfw-table-cell font-quran' + (wideWords && item.span2 ? ' sfw-wide-cell' : '')}
                        done={checked.has(item.id)}
                        speaking={speaking === item.id} aria-label={item.word}
                        onClick={() => playWord(item)}>
                        <span className="sfw-word"><span className="sfw-word-ink" lang="ar">{renderWord(item)}</span></span>
                      </ReadingCell>
                    ))}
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
