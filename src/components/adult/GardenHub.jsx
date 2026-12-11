import React, { useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Play,
  Star,
  Volume2,
  X,
  Gamepad2,
  CheckCircle2,
  ArrowRight,
  Layers,
} from 'lucide-react';
import ReaderDialog from './ReaderDialog';
import ElifbaMark from '../common/ElifbaMark';
import RafiMascot from '../common/RafiMascot';
import ThemePicker from '../common/ThemePicker';
import { FlagTR, FlagDE } from '../common/CountryFlags';
import { SectionIcon, ActivityIcon } from '../common/GardenIcons';
import { LETTERS, letterName } from '../../data/alphabetData';
import { SECTIONS_DATA } from '../../data/curriculumData';
import { PAGE_ACTIVITIES, activityKey } from '../../data/bookActivities';
import { playAudioFile, sfx } from '../../utils/audioPlayer';

const MAIN_SECTIONS = [
  {
    num: 1,
    page: 14,
    startPage: 6,
    endPage: 44,
    arab: 'ا ب',
    accent: 'emerald',
    pagesTr: '1. Bölüm',
    pagesDe: '1. Teil',
    titleTr: 'Elifba ve Kur’an Harfleri',
    titleDe: 'Elifba & Koranbuchstaben',
    subTr: 'Harfler, harekeler, cezm ve şedde',
    subDe: 'Buchstaben, Vokale, Dschezm & Schedde',
  },
  {
    num: 2,
    page: 47,
    startPage: 45,
    endPage: 56,
    arab: 'دُعَاء',
    accent: 'gold',
    pagesTr: '2. Bölüm',
    pagesDe: '2. Teil',
    titleTr: 'Namaz Duaları ve Tesbihât',
    titleDe: 'Namaz-Bittgebete & Tesbihât',
    subTr: 'Sübhâneke, Tahiyyât, Salli-Bârik, Kunût',
    subDe: 'Subhâneke, Tahiyyât, Salli-Bârik & Qunût',
  },
  {
    num: 3,
    page: 60,
    startPage: 57,
    endPage: 66,
    arab: 'سُورَة',
    accent: 'sky',
    pagesTr: '3. Bölüm',
    pagesDe: '3. Teil',
    titleTr: 'Kısa Namaz Sureleri',
    titleDe: 'Kurze Gebetssuren',
    subTr: 'Fâtiha, İhlâs, Felak, Nâs ve Âyetü’l-Kürsî',
    subDe: 'Fâtiha, Ichlâs, Felaq, Nâs & Âyetul-Kursî',
  },
  {
    num: 4,
    page: 68,
    startPage: 67,
    endPage: 74,
    arab: '٣٢',
    accent: 'plum',
    pagesTr: '4. Bölüm',
    pagesDe: '4. Teil',
    titleTr: 'Temel Dini Bilgiler (32 Farz)',
    titleDe: 'Religiöses Grundwissen (32 Farz)',
    subTr: 'İslam, iman, abdest ve namazın farzları',
    subDe: 'Säulen des Islam, Wudû & Gebetspflichten',
  },
];

const ACTIVITY_ACCENTS = {
  squirrel:  'coral',
  makhraj:   'sky',
  recognize: 'gold',
  listen:    'emerald',
  pairs:     'gold',
  trace:     'emerald',
  quiz:      'gold',
  similar:   'coral',
  grid:      'sky',
  train:     'sky',
  chameleon: 'coral',
  detective: 'gold',
  puzzle:    'emerald',
};

function buildAllSortedActivities() {
  const pages = Object.keys(PAGE_ACTIVITIES)
    .map(Number)
    .sort((a, b) => a - b);

  const items = [];
  for (const page of pages) {
    if (page === 15) {
      items.push({
        page: 15,
        id: 'quiz',
        tr: 'Harf Testi (10 Soru)',
        de: 'Buchstaben-Quiz (10 Fragen)',
        hint: {
          tr: '10 soruluk renkli harf yarışması!',
          de: 'Buntes Buchstaben-Quiz mit 10 Fragen!',
        },
        accent: ACTIVITY_ACCENTS.quiz,
      });
    }
    for (const act of PAGE_ACTIVITIES[page]) {
      items.push({ page, ...act, accent: ACTIVITY_ACCENTS[act.id] || 'emerald' });
    }
  }
  items.push(
    {
      page: 53,
      id: 'kunut_ladder',
      tr: 'Kunût · Yankı Merdiveni',
      de: 'Qunût · Echo-Treppe',
      hint: { tr: 'Türkçe okunuşla basamak basamak dinle ve tekrarla!', de: 'Schritt für Schritt hören und nachsprechen!' },
      accent: 'emerald',
    },
    {
      page: 53,
      id: 'kunut_train',
      tr: 'Kunût · Dua Treni',
      de: 'Qunût · Bittgebet-Zug',
      hint: { tr: 'Karışık Türkçe kelimeleri doğru sırayla vagonlara diz!', de: 'Ordne die Wörter in der richtigen Reihenfolge!' },
      accent: 'sky',
    },
    {
      page: 53,
      id: 'kunut_eraser',
      tr: 'Kunût · Sihirli Silgi',
      de: 'Qunût · Zauberradierer',
      hint: { tr: 'Kelimeleri kademeli gizleyerek ezberini test et!', de: 'Wörter schrittweise verdecken und auswendig üben!' },
      accent: 'plum',
    }
  );
  return items;
}

const ALL_ACTIVITIES = buildAllSortedActivities();

const SORTED_SECTIONS = SECTIONS_DATA.map(sec => ({
  ...sec,
  accent: MAIN_SECTIONS.find(m => m.num === sec.id)?.accent || 'emerald',
  topics: [...sec.topics].sort((a, b) => a.page - b.page),
}));

const TOTAL_SUBTOPICS = SORTED_SECTIONS.reduce((sum, s) => sum + s.topics.length, 0);

export default function GardenHub({
  lang = 'tr',
  currentPage = 14,
  totalPages = 69,
  completedCount = 0,
  completedIds = [],
  theme = 'aqua',
  speed = 1,
  isWelcome = false,
  onChoose,
  onClose,
  onJumpPage,
  onLaunchGame,
  onThemeChange,
  onLangChange,
}) {
  const de = lang === 'de';
  const topicsPanelRef = useRef(null);
  const topicsListRef = useRef(null);
  const activeSection = MAIN_SECTIONS.find(s => currentPage >= s.startPage && currentPage <= s.endPage)?.num || 1;
  const [quickTab, setQuickTab] = useState('sections');
  const [selectedSectionId, setSelectedSectionId] = useState(activeSection);
  const progressPct = Math.max(0, Math.min(100, Math.round(((currentPage - 5) / Math.max(1, totalPages)) * 100)));
  const dailyLetter = useMemo(() => {
    const idx = (new Date().getDate() % Math.min(LETTERS.length, 28));
    return LETTERS[idx] || LETTERS[1] || LETTERS[0];
  }, []);

  const visibleSections = useMemo(() => {
    if (selectedSectionId === 'all') return SORTED_SECTIONS;
    return SORTED_SECTIONS.filter(s => s.id === selectedSectionId);
  }, [selectedSectionId]);

  const listenDailyLetter = () => {
    if (!dailyLetter?.audio) return;
    playAudioFile(dailyLetter.audio, {
      label: `${letterName(dailyLetter, lang)} · ${de ? 'Buchstabe des Tages' : 'Günün harfi'}`,
      speed,
      presentation: 'activity',
    });
  };

  const handleContinueWithGames = () => {
    sfx.playStar();
    if (isWelcome) {
      onChoose?.(true);
    } else {
      onClose?.();
    }
  };

  const handleReadOnly = () => {
    if (isWelcome) {
      onChoose?.(false);
    } else {
      onClose?.();
    }
  };

  return (
    <ReaderDialog
      labelledBy="garden-hub-title"
      onClose={isWelcome ? undefined : onClose}
      className="garden-hub-backdrop"
    >
      <div className="garden-hub">
        {/* Top Bar */}
        <header className="garden-hub-nav">
          <div className="garden-brand">
            <ElifbaMark className="garden-brand-mark" />
            <div>
              <strong className="garden-brand-title">{de ? 'Elif-Ba Garten' : 'Elif-Ba Bahçesi'}</strong>
              <span className="garden-brand-sub">{de ? 'Koranbuchstaben entdecken' : 'Kur’an Harflerini Keşfet'}</span>
            </div>
          </div>

          <div className="garden-nav-actions">
            <span className="garden-stat-pill garden-stat-star">
              <Star size={16} fill="currentColor" aria-hidden="true" />
              <span>{completedCount} {de ? 'Sterne' : 'Yıldız'}</span>
            </span>

            {onLangChange && (
              <button
                type="button"
                className="garden-flag-btn"
                onClick={() => onLangChange(de ? 'tr' : 'de')}
                aria-label={de ? 'Sprache: Deutsch (zu Türkisch wechseln)' : 'Dil: Türkçe (Almancaya geç)'}
                title={de ? 'Deutsch · Türkçeye geç' : 'Türkçe · Auf Deutsch wechseln'}
              >
                {de ? <FlagDE circle size={24} /> : <FlagTR circle size={24} />}
              </button>
            )}

            {onThemeChange && (
              <ThemePicker theme={theme} onChange={onThemeChange} lang={lang} />
            )}

            {!isWelcome && onClose && (
              <button
                type="button"
                className="garden-icon-btn"
                onClick={onClose}
                aria-label={de ? 'Schließen' : 'Kapat'}
              >
                <X size={20} />
              </button>
            )}
          </div>
        </header>

        {/* Compact Emerald Hero Banner */}
        <section className="garden-hero">
          <div className="garden-hero-left">
            <div className="garden-hero-mascot" aria-hidden="true">
              <RafiMascot state="idle" />
            </div>

            <div className="garden-hero-copy">
              <span className="garden-hero-eyebrow">
                {de ? 'WILLKOMMEN, KLEINER ENTDECKER!' : 'HOŞ GELDİN KÜÇÜK KÂŞİF!'}
              </span>
              <h2 id="garden-hub-title">
                {de ? 'Hallo! Welchen Buchstaben lernen wir heute?' : 'Merhaba! Bugün hangi dersi öğrenelim?'}
              </h2>
              <p>
                {de
                  ? `Du bist auf Seite ${currentPage}. Höre Buchstaben, lerne kurze Suren oder übe spielerisch!`
                  : `Kitabında ${currentPage}. sayfadasın. Harfleri sesli dinle, kısa sureleri öğren veya etkinliklerle pratik yap!`}
              </p>

              <div className="garden-hero-cta">
                <button
                  type="button"
                  className="garden-btn garden-btn-gold"
                  onClick={handleContinueWithGames}
                >
                  <Play size={17} fill="currentColor" aria-hidden="true" />
                  <span>
                    {isWelcome
                      ? (de ? 'Mit Aktivitäten entdecken' : 'Etkinliklerle Keşfet')
                      : (de ? `Weiter ab Seite ${currentPage}` : `Sayfa ${currentPage}’ten Devam Et`)}
                  </span>
                </button>

                {isWelcome && (
                  <button
                    type="button"
                    className="garden-btn garden-btn-emerald-outline"
                    onClick={handleReadOnly}
                  >
                    <BookOpen size={17} aria-hidden="true" />
                    <span>{de ? 'Nur lesen & hören' : 'Sadece Oku & Dinle'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {dailyLetter && (
            <div className="garden-daily-card">
              <span className="garden-daily-label">{de ? 'BUCHSTABE DES TAGES' : 'GÜNÜN HARFİ'}</span>
              <span className="garden-daily-glyph font-quran" lang="ar" dir="rtl">{dailyLetter.char}</span>
              <button type="button" className="garden-daily-listen" onClick={listenDailyLetter}>
                <Volume2 size={14} aria-hidden="true" />
                <span>{de ? 'Hören' : 'Dinle'} · {letterName(dailyLetter, lang)}</span>
              </button>
            </div>
          )}
        </section>

        {/* Bottom Two-Column Grid: 4 Ana Bölüm + Scrollable Hızlı Etkinlikler / Hızlı Sureler */}
        <div className="garden-hub-grid">
          <section className="garden-panel garden-journey-panel">
            <div className="garden-panel-head">
              <h3>{de ? 'Lernstationen' : 'Öğrenme Durakları'}</h3>
              <span className="garden-progress-chip">%{progressPct} {de ? 'gelesen' : 'İlerleme'}</span>
            </div>

            <div className="garden-chapters">
              {MAIN_SECTIONS.map(ch => {
                const isSelected = quickTab === 'sections' && selectedSectionId === ch.num;
                const isCurrent = activeSection === ch.num;
                return (
                  <button
                    key={ch.num}
                    type="button"
                    className={`garden-chapter-card accent-${ch.accent} ${isSelected || isCurrent ? 'is-active' : ''}`}
                    aria-pressed={isSelected}
                    onClick={() => {
                      sfx.playStar();
                      setSelectedSectionId(ch.num);
                      setQuickTab('sections');
                      requestAnimationFrame(() => {
                        if (topicsListRef.current) topicsListRef.current.scrollTop = 0;
                        if (typeof window !== 'undefined' && window.innerWidth <= 980) {
                          topicsPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }
                      });
                    }}
                  >
                    <div className="garden-chapter-top">
                      <span className="garden-chapter-pages">{de ? ch.pagesDe : ch.pagesTr}</span>
                      {isSelected && (
                        <span className="garden-chapter-badge is-now">
                          {de ? 'Ausgewählt' : 'Seçili'}
                        </span>
                      )}
                    </div>
                    <div className="garden-chapter-body">
                      <span className="garden-chapter-icon-wrap">
                        <SectionIcon id={ch.num} />
                      </span>
                      <div>
                        <strong>{de ? ch.titleDe : ch.titleTr}</strong>
                        <span>{de ? ch.subDe : ch.subTr}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="garden-panel garden-games-panel" ref={topicsPanelRef}>
            <div className="garden-quick-tabs" role="tablist" aria-label={de ? 'Bereiche' : 'Sekmeler'}>
              <button
                type="button"
                role="tab"
                aria-selected={quickTab === 'sections'}
                className={`garden-quick-tab ${quickTab === 'sections' ? 'is-active' : ''}`}
                onClick={() => setQuickTab('sections')}
              >
                <Layers size={15} aria-hidden="true" />
                <span>{de ? 'Teile' : 'Bölümler'}</span>
                <span className="garden-tab-count">{TOTAL_SUBTOPICS}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={quickTab === 'activities'}
                className={`garden-quick-tab ${quickTab === 'activities' ? 'is-active' : ''}`}
                onClick={() => setQuickTab('activities')}
              >
                <Gamepad2 size={15} aria-hidden="true" />
                <span>{de ? 'Aktivitäten' : 'Etkinlikler'}</span>
                <span className="garden-tab-count">{ALL_ACTIVITIES.length}</span>
              </button>
            </div>

            {quickTab === 'sections' ? (
              <div ref={topicsListRef} className="garden-scroll-list garden-sections-sublist" role="tabpanel" aria-label={de ? 'Unterthemen der Hauptbereiche' : 'Ana bölümlerin alt başlıkları'}>
                <div className="garden-section-filter-bar">
                  <span className="garden-section-filter-label">
                    {selectedSectionId === 'all'
                      ? (de ? 'Alle 4 Bereiche' : 'Tüm Bölümler (4)')
                      : (de ? `${selectedSectionId}. Teil · Themen` : `${selectedSectionId}. Bölüm · Konular`)}
                  </span>
                  <button
                    type="button"
                    className="garden-show-all-btn"
                    onClick={() => setSelectedSectionId(prev => (prev === 'all' ? activeSection : 'all'))}
                  >
                    {selectedSectionId === 'all'
                      ? (de ? 'Nur aktuellen Teil' : 'Sadece Aktif Bölüm')
                      : (de ? 'Alle zeigen' : 'Tümünü Göster')}
                  </button>
                </div>

                {visibleSections.map(sec => (
                  <div key={sec.id} className="garden-sub-section-block">
                    <div className={`garden-sub-group-head accent-${sec.accent}`}>
                      <span>{de ? sec.titleDe : sec.titleTr}</span>
                      <small>{sec.topics.length}</small>
                    </div>
                    {sec.topics.map((topic, idx) => (
                      <button
                        key={`${sec.id}-${topic.page}-${idx}`}
                        type="button"
                        className={`garden-surah-row ${currentPage === topic.page ? 'is-current-topic' : ''}`}
                        onClick={() => {
                          sfx.playStar();
                          onJumpPage?.(topic.page);
                        }}
                      >
                        <span className="garden-surah-icon-wrap"><SectionIcon id={sec.id} /></span>
                        <span className="garden-surah-name">{de ? topic.nameDe : topic.nameTr}</span>
                        <span className="garden-surah-meta">
                          <span className="garden-page-chip">{`S.${topic.page}`}</span>
                          <ArrowRight size={14} className="garden-surah-arrow" aria-hidden="true" />
                        </span>
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            ) : (
              <div className="garden-scroll-list garden-quick-games" role="tabpanel" aria-label={de ? 'Alle Aktivitäten nach Seitenzahl' : 'Sayfa sırasına göre tüm etkinlikler'}>
                {ALL_ACTIVITIES.map(item => {
                  const done = completedIds.includes(activityKey(item.page, item.id));
                  return (
                    <button
                      key={`${item.page}-${item.id}`}
                      type="button"
                      className={`garden-game-tile accent-${item.accent} ${done ? 'is-done' : ''}`}
                      onClick={() => {
                        onLaunchGame?.(item.page, item.id);
                      }}
                    >
                      <span className="garden-game-icon-wrap"><ActivityIcon id={item.id} /></span>
                      <span className="garden-game-copy">
                        <strong>{de ? item.de : item.tr}</strong>
                        <small>{item.hint[lang]}</small>
                      </span>
                      <span className="garden-item-meta">
                        {done && <CheckCircle2 size={14} className="garden-done-icon" aria-hidden="true" />}
                        <span className="garden-page-chip">{de ? `S.${item.page}` : `S.${item.page}`}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {isWelcome && (
              <p className="garden-welcome-foot">
                <CheckCircle2 size={14} aria-hidden="true" />
                <span>{de ? 'Deine Wahl wird in diesem Browser gespeichert.' : 'Tercihin bu tarayıcıda hatırlanır.'}</span>
              </p>
            )}
          </section>
        </div>
      </div>
    </ReaderDialog>
  );
}
