import React from 'react';
import { Volume2 } from 'lucide-react';

export default function PrayerReadingStack({ prayer, lang, onListen }) {
  const de = lang === 'de';
  const listen = de ? 'Bittgebet anhören' : 'Duayı Dinle';
  const readings = [
    { type: 'arabic', label: de ? prayer.titleDe : prayer.titleTr,
      text: prayer.phrases.map(phrase => phrase.ar).join(' '), hint: listen },
    { type: 'pronunciation', label: de ? 'Aussprache' : 'Türkçe Okunuşu',
      text: prayer.phrases.map(phrase => de ? phrase.okunusDe : phrase.okunusTr).join(' '), hint: listen },
    { type: 'meaning', label: de ? 'Bedeutung' : 'Anlamı',
      text: de ? prayer.fullMeaningDe : prayer.fullMeaningTr,
      hint: de ? 'Bedeutung anhören' : 'Anlamını Dinle' },
  ];

  return (
    <article className="spr-reading-layout">
      {readings.map(({ type, label, text, hint }) => (
        <section key={type} className="spr-reading-section" data-reading={type}>
          <h2>{label}</h2>
          <button type="button" className="spr-prayer-listen" title={hint} onClick={() => onListen(type)}>
            {type === 'arabic'
              ? <span className="spr-reading-arabic font-quran arabic-card-phrase" lang="ar" dir="rtl">{text}</span>
              : <span className="spr-reading-text">{text}</span>}
            <Volume2 size={17} aria-hidden="true" />
          </button>
        </section>
      ))}
    </article>
  );
}
