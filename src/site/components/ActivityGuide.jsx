import React, { useLayoutEffect, useRef, useState } from 'react';
import { Play, LockKeyhole, X } from 'lucide-react';
import { ActivityIcon } from '../../components/common/GardenIcons.jsx';
import { MEMORY_LEVELS } from '../../data/bookActivities.js';
import { CRITTERS, SPEED_MODES, loadStats } from '../../ebook/components/SquirrelWorkshop.jsx';
import { FADE_LEVELS } from '../../ebook/components/KunutWorkshop.jsx';
import { activityGuides } from '../data/activityGuides.js';
import { activityTitle } from '../data/siteCurriculum.js';

function Choices({ label, items, value, onChange, lang, caught }) {
  return (
    <fieldset className="game-choices">
      <legend>{label}</legend>
      <div>
        {items.map(item => {
          const locked = item.unlockAt > caught;
          return (
            <button type="button" key={item.id} aria-pressed={value === item.id}
              disabled={locked} onClick={() => onChange(item.id)}>
              {item.emoji} {item[lang]}
              {locked && <><LockKeyhole size={13} />{item.unlockAt}</>}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export default function ActivityGuide({ activity, lang, paused, onStart, onClose, defaults }) {
  const de = lang === 'de';
  const { id } = activity;
  const [options, setOptions] = useState({
    speedId: 'medium', critter: 'squirrel', pairs: 6, stage: 1, dua: 'kunut1', fade: 1, ...defaults,
  });
  const [caught] = useState(() => id === 'squirrel' ? loadStats().totalCaught : 0);
  const choice = key => ({
    lang, value: options[key], onChange: value => setOptions(prev => ({ ...prev, [key]: value })),
  });
  const study = id === 'makhraj' || id.startsWith('kunut_');
  const startActivity = () => onStart(options);
  const closeLabel = paused ? (de ? 'Schließen' : 'Kapat')
    : (de ? 'Anleitung schließen und starten' : 'Kılavuzu kapat ve başlat');
  const dialog = useRef(null);
  useLayoutEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);

  const card = (
    <div className="game-guide">
      <div className="game-guide-head">
        <ActivityIcon id={id} />
        <div>
          <span>{paused ? (de ? 'Pause' : 'Duraklatıldı') : study
            ? (de ? 'So übst du' : 'Nasıl çalışılır?') : (de ? 'So spielst du' : 'Nasıl oynanır?')}</span>
          <h1 id="game-guide-title">{activityTitle(activity, lang)}</h1>
        </div>
        <button type="button" className="activity-btn game-guide-close" onClick={paused ? onClose : startActivity} aria-label={closeLabel} title={closeLabel}>
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      <p>{activityGuides[id][lang]}{id === 'trace' && (de
        ? ' Die 29 Karten zeigen 28 Buchstaben und die Verbindung Lām-Alif (لا).'
        : ' 29 kartta 28 harf ve Lâm-Elif (لا) birleşimi var.')}</p>
      {!paused && (
        <div className="game-settings">
          {id === 'squirrel' && <>
            <Choices label={de ? 'Tempo · 15 Runden' : 'Hız · 15 tur'} items={SPEED_MODES} {...choice('speedId')} />
            <Choices label={de ? 'Figur' : 'Karakter'} items={CRITTERS} caught={caught} {...choice('critter')} />
          </>}
          {id === 'pairs' && <Choices label={de ? 'Paare' : 'Çift sayısı'}
            items={MEMORY_LEVELS.map(n => ({ id: n, tr: n, de: n }))} {...choice('pairs')} />}
          {id === 'trace' && <Choices label={de ? 'Modus' : 'Oyun modu'}
            items={[{id: 1, tr: 'Sıralı', de: 'Geordnet'}, {id: 2, tr: 'Karışık', de: 'Gemischt'}]} {...choice('stage')} />}
          {id.startsWith('kunut_') && <Choices label={de ? 'Gebet' : 'Dua'}
            items={[{id: 'kunut1', tr: 'Kunût 1', de: 'Qunût 1'}, {id: 'kunut2', tr: 'Kunût 2', de: 'Qunût 2'}]} {...choice('dua')} />}
          {id === 'kunut_eraser' && <Choices label={de ? 'Verdeckungsgrad' : 'Gizleme seviyesi'}
            items={FADE_LEVELS} {...choice('fade')} />}
        </div>
      )}
      <button type="button" className="activity-btn activity-primary game-start" onClick={startActivity}>
        <Play size={18} fill="currentColor" />
        {paused ? (de ? 'Weiter' : 'Devam et') : (de ? 'Starten' : 'Başlat')}
      </button>
    </div>
  );
  return (
    <dialog ref={dialog} className={paused ? 'game-pause' : 'game-intro'} aria-labelledby="game-guide-title"
      onCancel={e => { e.preventDefault(); if (paused) onStart(); }}>{card}</dialog>
  );
}
