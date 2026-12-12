import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Play,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import ElifbaMark from '../../components/common/ElifbaMark.jsx';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import { LETTERS, letterName } from '../../data/alphabetData.js';
import { playAudioFile, sfx } from '../../utils/audioPlayer.js';
import {
  SITE_MAIN_SECTIONS,
  SITE_SECTIONS,
  TOTAL_SITE_TOPICS,
  ACTIVE_SITE_TOPICS,
} from '../data/siteCurriculum.js';
import { TopicVectorIcon, TOPIC_WATERMARKS } from '../components/TopicVectorIcon.jsx';
import '../styles/site-home.css';

const SHORT_SECTION_LABELS = {
  1: { tr: '1. Elifba', de: '1. Elifba' },
  2: { tr: '2. Dualar', de: '2. Gebete' },
  3: { tr: '3. Sureler', de: '3. Suren' },
  4: { tr: '4. 32 Farz', de: '4. 32 Farz' },
};

export default function HomePage({
  lang = 'tr',
  theme = 'aqua',
  effects = true,
  speed = 1,
  onNavigate,
  ebookHref,
  onOpenShortcuts,
  onLangChange,
  onThemeChange,
  onEffectsChange,
}) {
  const de = lang === 'de';
  const searchRef = useRef(null);
  const [selectedSectionId, setSelectedSectionId] = useState(1);
  const [query, setQuery] = useState('');

  const dailyLetter = useMemo(() => {
    const idx = new Date().getDate() % Math.min(LETTERS.length, 28);
    return LETTERS[idx] || LETTERS[1] || LETTERS[0];
  }, []);

  const currentSection = useMemo(
    () => SITE_SECTIONS.find((s) => s.id === selectedSectionId) || SITE_SECTIONS[0],
    [selectedSectionId]
  );

  const currentMeta = useMemo(
    () => SITE_MAIN_SECTIONS.find((m) => m.id === selectedSectionId) || SITE_MAIN_SECTIONS[0],
    [selectedSectionId]
  );

  const firstActiveTopic = useMemo(
    () => SITE_SECTIONS.flatMap((s) => s.topics).find((t) => t.active) || null,
    []
  );

  const filteredTopics = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr');
    if (!q) return currentSection.topics;
    return SITE_SECTIONS.flatMap((sec) =>
      sec.topics
        .filter((t) => {
          const hay = [
            t.nameTr,
            t.nameDe,
            ...(t.subtopics || []).flatMap((st) => [st.nameTr, st.nameDe]),
          ]
            .join(' ')
            .toLocaleLowerCase('tr');
          return hay.includes(q);
        })
        .map((t) => ({ ...t, _sectionId: sec.id }))
    );
  }, [currentSection, query]);

  const listenDailyLetter = () => {
    if (!dailyLetter?.audio) return;
    playAudioFile(dailyLetter.audio, {
      label: `${letterName(dailyLetter, lang)} · ${de ? 'Buchstabe des Tages' : 'Günün harfi'}`,
      speed,
      presentation: 'activity',
    });
  };

  const handleOpenRoute = (item) => {
    if (!item?.active || !item.route) return;
    sfx.playStar();
    onNavigate?.(item.route);
  };

  return (
    <div className="site-home">
      {/* Unified Single-Row Top Bar (Concept A) */}
      <header className="site-home-nav">
        <div className="site-brand">
          <ElifbaMark className="site-brand-mark" />
          <div>
            <strong className="site-brand-title">
              {de ? 'Elif-Ba Garten' : 'Elif-Ba Bahçesi'}
            </strong>
            <span className="site-brand-sub">
              {ACTIVE_SITE_TOPICS} / {TOTAL_SITE_TOPICS} {de ? 'Lektionen' : 'Ders'}
            </span>
          </div>
        </div>

        <nav className="site-sec-pills" aria-label={de ? 'Bereiche' : 'Bölümler'}>
          {SITE_MAIN_SECTIONS.map((sec) => {
            const isSel = selectedSectionId === sec.id && !query.trim();
            return (
              <button
                key={sec.id}
                type="button"
                className={`site-sec-pill ${isSel ? 'is-active' : ''}`}
                aria-pressed={isSel}
                onClick={() => {
                  setQuery('');
                  setSelectedSectionId(sec.id);
                }}
              >
                {de ? SHORT_SECTION_LABELS[sec.id].de : SHORT_SECTION_LABELS[sec.id].tr}
              </button>
            );
          })}
        </nav>

        <div className="site-nav-actions">
          {dailyLetter && (
            <button
              type="button"
              className="site-daily-mini"
              onClick={listenDailyLetter}
              aria-label={de ? 'Buchstabe des Tages anhören' : 'Günün harfini dinle'}
              title={de ? 'Buchstabe des Tages anhören' : 'Günün harfini dinle'}
            >
              <Volume2 size={14} aria-hidden="true" />
              <span className="site-daily-mini-lbl">
                {de ? 'Tageszeichen' : 'Günün Harfi'}
              </span>
              <span className="site-daily-mini-ar font-quran" lang="ar" dir="rtl">
                {dailyLetter.char}
              </span>
            </button>
          )}

          <SiteSettingsMenu
            lang={lang}
            theme={theme}
            effects={effects}
            onLangChange={onLangChange}
            onThemeChange={onThemeChange}
            onEffectsChange={onEffectsChange}
            ebookHref={ebookHref}
            onOpenShortcuts={onOpenShortcuts}
          />
        </div>
      </header>

      {/* Compact Action + Quick Search Strip (Zero Extra Height) */}
      <section className="site-subbar">
        <div className="site-subbar-copy">
          <h1>
            {query.trim()
              ? de
                ? `Suchergebnisse (${filteredTopics.length})`
                : `Arama Sonuçları (${filteredTopics.length})`
              : de
                ? currentMeta.titleDe
                : currentMeta.titleTr}
          </h1>
          <p>
            {query.trim()
              ? de
                ? 'Alle passenden Lektionen im Überblick'
                : 'Eşleşen tüm dersler'
              : de
                ? currentMeta.subDe
                : currentMeta.subTr}
          </p>
        </div>

        <div className="site-subbar-right">
          <div className="site-search-wrap">
            <Search size={14} className="site-search-ic" aria-hidden="true" />
            <input
              ref={searchRef}
              type="search"
              data-site-search="true"
              className="site-search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={de ? 'Lektion suchen... (/)' : 'Ders ara... (/)'}
              aria-label={de ? 'Lektion suchen' : 'Ders ara'}
            />
            {query && (
              <button
                type="button"
                className="site-search-clear"
                onClick={() => setQuery('')}
                aria-label={de ? 'Suche löschen' : 'Aramayı temizle'}
              >
                <X size={13} aria-hidden="true" />
              </button>
            )}
          </div>

          {firstActiveTopic && (
            <button
              type="button"
              className="site-btn-theme"
              onClick={() => handleOpenRoute(firstActiveTopic)}
            >
              <Play size={14} fill="currentColor" aria-hidden="true" />
              <span>{de ? 'Starten' : 'Başla'}</span>
            </button>
          )}
        </div>
      </section>

      {/* Concept E: Modern Calligraphy Gallery Grid (3 Columns) */}
      <main className="site-gallery-grid" aria-label={de ? 'Lektionen' : 'Dersler'}>
        {filteredTopics.length === 0 ? (
          <div className="site-empty-state">
            <p>
              {de
                ? 'Keine passende Lektion gefunden.'
                : 'Aramanla eşleşen bir ders bulunamadı.'}
            </p>
          </div>
        ) : (
          filteredTopics.map((topic) => {
            const secId = topic._sectionId || currentSection.id;
            const watermark = TOPIC_WATERMARKS[topic.page] || '';
            const hasSubtopics = Array.isArray(topic.subtopics) && topic.subtopics.length > 0;

            if (hasSubtopics) {
              return (
                <article
                  key={topic.id}
                  className={`site-e-card ${topic.active ? 'is-ready' : 'is-upcoming'}`}
                >
                  {watermark && (
                    <span className="site-e-wm font-quran" lang="ar" aria-hidden="true">
                      {watermark}
                    </span>
                  )}

                  <div className="site-e-head">
                    <span className="site-e-icon">
                      <TopicVectorIcon page={topic.page} sectionId={secId} />
                    </span>
                    <h2 className="site-e-title">
                      {de ? topic.nameDe : topic.nameTr}
                    </h2>
                  </div>

                  <div className="site-e-chips">
                    {topic.subtopics.map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        disabled={!sub.active}
                        className="site-e-chip"
                        onClick={() => handleOpenRoute(sub)}
                      >
                        {de ? sub.nameDe : sub.nameTr}
                      </button>
                    ))}
                  </div>
                </article>
              );
            }

            return (
              <button
                key={topic.id}
                type="button"
                disabled={!topic.active}
                className={`site-e-card site-e-single ${
                  topic.active ? 'is-ready' : 'is-upcoming'
                }`}
                onClick={() => handleOpenRoute(topic)}
              >
                {watermark && (
                  <span className="site-e-wm font-quran" lang="ar" aria-hidden="true">
                    {watermark}
                  </span>
                )}

                <div className="site-e-head">
                  <span className="site-e-icon">
                    <TopicVectorIcon page={topic.page} sectionId={secId} />
                  </span>
                  <h2 className="site-e-title">
                    {de ? topic.nameDe : topic.nameTr}
                  </h2>
                </div>

                <span className="site-e-action">
                  {topic.active ? (
                    <ArrowRight size={16} aria-hidden="true" />
                  ) : (
                    <span className="site-badge-soon">
                      <Clock size={11} aria-hidden="true" />
                      <span>{de ? 'Bald' : 'Yakında'}</span>
                    </span>
                  )}
                </span>
              </button>
            );
          })
        )}
      </main>
    </div>
  );
}
