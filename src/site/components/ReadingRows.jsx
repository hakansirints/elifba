import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { stopCurrentAudio } from '../../utils/audioPlayer.js';
import ReadingCell from './ReadingCell.jsx';
import { readingStride } from '../utils/focusFlow.js';

const wide = window.matchMedia('(min-width: 1100px) and (min-height: 710px)');
function subscribe(callback) {
  wide.addEventListener('change', callback);
  return () => wide.removeEventListener('change', callback);
}

export function useReadingStride(rows, size, enabled = true) {
  const desktop = useSyncExternalStore(subscribe, () => wide.matches);
  return readingStride(rows, enabled && desktop, size);
}

export function useRowPlayback(rows, speed, stride = 1, interval = 1250) {
  const [playingRow, setPlayingRow] = useState(null);
  const [speakingKey, setSpeakingKey] = useState(null);
  const autoTimerRef = useRef(null);
  const speakTimerRef = useRef(null);

  function stopAutoPlay() {
    clearTimeout(autoTimerRef.current);
    clearTimeout(speakTimerRef.current);
    setPlayingRow(null);
    setSpeakingKey(null);
  }

  useEffect(() => () => {
    stopAutoPlay();
    stopCurrentAudio();
  }, [stride]);

  function toggleRow(index, playCell) {
    stopAutoPlay();
    stopCurrentAudio();
    if (playingRow === index) return;
    setPlayingRow(index);
    let col = 0;
    function next() {
      if (col >= rows[index].length) return stopAutoPlay();
      playCell(index, col, rows[index][col], { fromAuto: true });
      col += 1;
      autoTimerRef.current = setTimeout(next, Math.round(interval / Math.max(0.6, speed)));
    }
    next();
  }

  return { playingRow, speakingKey, setSpeakingKey, speakTimerRef, stopAutoPlay, toggleRow };
}

export default function ReadingRows({
  rows, activeRow, stride = 1, de, readKeys, speakingKey, playingRow,
  onPlay, onListen, level, phrase, columns,
}) {
  const count = rows.reduce((total, row) => total + row.length, 0);
  const visible = rows.slice(activeRow, activeRow + stride);
  return (
    <div className={stride === 2 ? 'reading-rows is-paired' : 'reading-rows'}>
      {visible.map((row, offset) => {
        const index = activeRow + offset;
        const playing = playingRow === index;
        return (
          <div key={index} className="reading-line">
            <div className="sm-row-head">
              <div className="sm-row-badge">
                <span className="sm-row-pill">
                  {de ? `Zeile ${index + 1} / ${rows.length}` : `${index + 1}. Satır / ${rows.length}`}
                </span>
                {level && <span className="scez-level-pill">{level(index, de)}</span>}
                {!offset && <span className="sm-row-sub">{readKeys.size} / {count} {de ? 'gelesen' : 'okundu'}</span>}
              </div>
              <button type="button" className="sm-play-row-btn" onClick={() => onListen(index)}>
                {playing ? <Square size={14} /> : <Volume2 size={15} />}
                {playing ? (de ? 'Stoppen' : 'Durdur') : (de ? 'Zeile anhören' : 'Satırı Sırayla Dinle')}
              </button>
            </div>
            <div className={phrase || columns === 3 ? 'stop-phrase-grid' : 'sfw-word-grid'} dir="rtl">
              {row.map((item, col) => {
                const key = `${index}-${col}`;
                return (
                  <ReadingCell key={key} className={item.span2 ? 'sfw-word-card stop-span-2' : 'sfw-word-card'}
                    column={String.fromCharCode(65 + col)} done={readKeys.has(key)}
                    speaking={speakingKey === key} aria-label={item.word}
                    onClick={() => onPlay(index, col, item)}>
                    <span className={`sfw-word-ar font-quran ${phrase ? 'stop-phrase-card' : ''}`} lang="ar">
                      {item.word}
                    </span>
                  </ReadingCell>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
