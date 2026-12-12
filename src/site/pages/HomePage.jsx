import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Clock,
  CornerDownRight,
  Gamepad2,
  Layers,
  Play,
  Volume2,
} from 'lucide-react';
import ElifbaMark from '../../components/common/ElifbaMark.jsx';
import RafiMascot from '../../components/common/RafiMascot.jsx';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import { SectionIcon, ActivityIcon } from '../../components/common/GardenIcons.jsx';
import { LETTERS, letterName } from '../../data/alphabetData.js';
import { playAudioFile, sfx } from '../../utils/audioPlayer.js';
import {
  SITE_MAIN_SECTIONS,
  SITE_SECTIONS,
  SITE_ACTIVITIES,
  TOTAL_SITE_TOPICS,
  ACTIVE_SITE_TOPICS,
} from '../data/siteCurriculum.js';
import '../styles/site-home.css';

export default function HomePage({
  lang = 'tr',
  theme = 'aqua',
  effects = true,
  speed = 1,
  onNavigate,
  ebookHref,
  onLangChange,
  onThemeChange,
  onEffectsChange,
}) {
  const de = lang === 'de';
  const topicsPanelRef = useRef(null);
  const topicsListRef = useRef(null);

  const [quickTab, setQuickTab] = useState('sections');
  const [selectedSectionId, setSelectedSectionId] = useState(1);
  const [expandedTopics, setExpandedTopics] = useState(() => ({
    'sec-1-topic-1': true,
  }));

  const toggleTopicExpand = (topicId) => {
    setExpandedTopics((prev) => ({ ...prev, [topicId]: !prev[topicId] }));
  };

  const dailyLetter = useMemo(() => {
    const idx = new Date().getDate() % Math.min(LETTERS.length, 28);
    return LETTERS[idx] || LETTERS[1] || LETTERS[0];
  }, []);

  const visibleSections = useMemo(() => {
    if (selectedSectionId === 'all') return SITE_SECTIONS;
    return SITE_SECTIONS.filter((s) => s.id === selectedSectionId);
  }, [selectedSectionId]);

  const firstActiveTopic = useMemo(
    () => SITE_SECTIONS.flatMap((s) => s.topics).find((t) => t.active) || null,
    []
  );

  const listenDailyLetter = () => {
    if (!dailyLetter?.audio) return;
    playAudioFile(dailyLetter.audio, {
      label: `${letterName(dailyLetter, lang)} · ${de ? 'Buchstabe des Tages' : 'Günün harfi'}`,
      speed,
      presentation: 'activity',
    });
  };

  const handleOpenTopic = (topic) => {
    if (!topic?.active || !topic.route) return;
    sfx.playStar();
    onNavigate?.(topic.route);
  };

  return (
    <div className="site-home">
      {/* Top Navigation Bar */}
      <header className="site-home-nav">
        <div className="site-brand">
          <ElifbaMark className="site-brand-mark" />
          <div>
            <strong className="site-brand-title">
              {de ? 'Elif-Ba Garten' : 'Elif-Ba Bahçesi'}
            </strong>
            <span className="site-brand-sub">
              {de ? 'Koranbuchstaben entdecken' : 'Kur’an Harflerini Keşfet'}
            </span>
          </div>
        </div>

        <div className="site-nav-actions">
          <span className="site-stat-pill">
            {ACTIVE_SITE_TOPICS} / {TOTAL_SITE_TOPICS} {de ? 'Lektionen aktiv' : 'Ders Aktif'}
          </span>

          <SiteSettingsMenu
            lang={lang}
            theme={theme}
            effects={effects}
            onLangChange={onLangChange}
            onThemeChange={onThemeChange}
            onEffectsChange={onEffectsChange}
            ebookHref={ebookHref}
          />
        </div>
      </header>

      {/* Minimalist Hero Banner */}
      <section className="site-hero">
        <div className="site-hero-left">
          <div className="site-hero-mascot" aria-hidden="true">
            <RafiMascot state="idle" />
          </div>

          <div className="site-hero-copy">
            <h1>
              {de
                ? 'Welchen Buchstaben lernen wir heute?'
                : 'Bugün hangi dersi öğrenelim?'}
            </h1>
            <p>
              {de
                ? 'Höre die Koranbuchstaben und lerne Schritt für Schritt.'
                : 'Kur’an harflerini sesli dinle, adım adım öğrenmeye başla.'}
            </p>
          </div>
        </div>

        <div className="site-hero-right">
          {firstActiveTopic && (
            <button
              type="button"
              className="site-btn-theme"
              onClick={() => handleOpenTopic(firstActiveTopic)}
            >
              <Play size={15} fill="currentColor" aria-hidden="true" />
              <span>
                {de
                  ? `Starten: ${firstActiveTopic.nameDe}`
                  : `Başla: ${firstActiveTopic.nameTr}`}
              </span>
            </button>
          )}

          {dailyLetter && (
            <button
              type="button"
              className="site-daily-card"
              onClick={listenDailyLetter}
              aria-label={de ? 'Buchstabe des Tages anhören' : 'Günün harfini dinle'}
              title={de ? 'Buchstabe des Tages anhören' : 'Günün harfini dinle'}
            >
              <span className="site-daily-meta">
                <span className="site-daily-label">
                  {de ? 'BUCHSTABE DES TAGES' : 'GÜNÜN HARFİ'}
                </span>
                <span className="site-daily-listen">
                  <Volume2 size={13} aria-hidden="true" />
                  <span>{de ? 'Hören' : 'Dinle'}</span>
                </span>
              </span>
              <span className="site-daily-glyph font-quran" lang="ar" dir="rtl">
                {dailyLetter.char}
              </span>
            </button>
          )}
        </div>
      </section>

      {/* Two-Column Grid: 4 Sections + Topics / Activities */}
      <div className="site-home-grid">
        <section className="site-panel" aria-label={de ? 'Lernstationen' : 'Öğrenme Durakları'}>
          <div className="site-panel-head">
            <h2>{de ? 'Lernstationen' : 'Öğrenme Durakları'}</h2>
            <span className="site-progress-chip">
              {de ? '4 Hauptbereiche' : '4 Ana Bölüm'}
            </span>
          </div>

          <div className="site-chapters">
            {SITE_MAIN_SECTIONS.map((sec) => {
              const isSelected = quickTab === 'sections' && selectedSectionId === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  className={`site-chapter-card accent-${sec.accent} ${isSelected ? 'is-selected' : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => {
                    sfx.playStar();
                    setSelectedSectionId(sec.id);
                    setQuickTab('sections');
                    requestAnimationFrame(() => {
                      if (topicsListRef.current) topicsListRef.current.scrollTop = 0;
                      if (typeof window !== 'undefined' && window.innerWidth <= 960) {
                        topicsPanelRef.current?.scrollIntoView({
                          behavior: 'smooth',
                          block: 'start',
                        });
                      }
                    });
                  }}
                >
                  <div className="site-chapter-top">
                    <span className="site-chapter-label">
                      {de ? sec.labelDe : sec.labelTr}
                    </span>
                    {isSelected && (
                      <span className="site-chapter-badge">
                        {de ? 'Ausgewählt' : 'Seçili'}
                      </span>
                    )}
                  </div>
                  <div className="site-chapter-body">
                    <span className="site-chapter-icon">
                      <SectionIcon id={sec.id} />
                    </span>
                    <div>
                      <strong>{de ? sec.titleDe : sec.titleTr}</strong>
                      <span>{de ? sec.subDe : sec.subTr}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="site-panel" ref={topicsPanelRef}>
          <div className="site-tabs" role="tablist" aria-label={de ? 'Bereiche' : 'Sekmeler'}>
            <button
              type="button"
              role="tab"
              aria-selected={quickTab === 'sections'}
              className={`site-tab-btn ${quickTab === 'sections' ? 'is-active' : ''}`}
              onClick={() => setQuickTab('sections')}
            >
              <Layers size={15} aria-hidden="true" />
              <span>{de ? 'Teile' : 'Bölümler'}</span>
              <span className="site-tab-count">{TOTAL_SITE_TOPICS}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={quickTab === 'activities'}
              className={`site-tab-btn ${quickTab === 'activities' ? 'is-active' : ''}`}
              onClick={() => setQuickTab('activities')}
            >
              <Gamepad2 size={15} aria-hidden="true" />
              <span>{de ? 'Aktivitäten' : 'Etkinlikler'}</span>
              <span className="site-tab-count">{SITE_ACTIVITIES.length}</span>
            </button>
          </div>

          {quickTab === 'sections' ? (
            <div
              ref={topicsListRef}
              className="site-scroll-list"
              role="tabpanel"
              aria-label={de ? 'Unterthemen der Hauptbereiche' : 'Ana bölümlerin konu başlıkları'}
            >
              <div className="site-filter-bar">
                <span className="site-filter-label">
                  {selectedSectionId === 'all'
                    ? de
                      ? 'Alle 4 Bereiche'
                      : 'Tüm Bölümler (4)'
                    : de
                      ? `${selectedSectionId}. Teil · Themen`
                      : `${selectedSectionId}. Bölüm · Konular`}
                </span>
                <button
                  type="button"
                  className="site-show-all-btn"
                  onClick={() =>
                    setSelectedSectionId((prev) => (prev === 'all' ? 1 : 'all'))
                  }
                >
                  {selectedSectionId === 'all'
                    ? de
                      ? 'Nur 1. Teil'
                      : 'Sadece 1. Bölüm'
                    : de
                      ? 'Alle zeigen'
                      : 'Tümünü Göster'}
                </button>
              </div>

              {visibleSections.map((sec) => (
                <div key={sec.id} className="site-sub-group">
                  <div className={`site-sub-group-head accent-${sec.accent}`}>
                    <span>{de ? sec.titleDe : sec.titleTr}</span>
                    <small>{sec.topics.length}</small>
                  </div>

                  {sec.topics.map((topic) => {
                    const hasSubs = Array.isArray(topic.subtopics) && topic.subtopics.length > 0;
                    const isExpanded = Boolean(expandedTopics[topic.id]);

                    if (hasSubs) {
                      return (
                        <div key={topic.id} className="site-topic-group">
                          <button
                            type="button"
                            className="site-topic-row is-active-lesson is-group-toggle"
                            aria-expanded={isExpanded}
                            onClick={() => toggleTopicExpand(topic.id)}
                          >
                            <span className="site-topic-icon">
                              <SectionIcon id={sec.id} />
                            </span>
                            <span className="site-topic-name">
                              {de ? topic.nameDe : topic.nameTr}
                            </span>
                            <span className="site-topic-meta">
                              <span className="site-badge-ready">
                                {topic.subtopics.length} {de ? 'Seiten' : 'Alt Konu'}
                              </span>
                              <ChevronDown
                                size={16}
                                className={`site-chevron ${isExpanded ? 'is-open' : ''}`}
                                aria-hidden="true"
                              />
                            </span>
                          </button>

                          {isExpanded && (
                            <div className="site-subtopics-list">
                              {topic.subtopics.map((sub, sIdx) => (
                                <button
                                  key={sub.id}
                                  type="button"
                                  disabled={!sub.active}
                                  className={`site-subtopic-row ${
                                    sub.active ? 'is-active-lesson' : 'is-upcoming'
                                  }`}
                                  onClick={() => handleOpenTopic(sub)}
                                >
                                  <CornerDownRight
                                    size={14}
                                    className="site-subtopic-branch"
                                    aria-hidden="true"
                                  />
                                  <span className="site-subtopic-num">{sIdx + 1}</span>
                                  <span className="site-topic-name">
                                    {de ? sub.nameDe : sub.nameTr}
                                  </span>
                                  <span className="site-topic-meta">
                                    {sub.active ? (
                                      <>
                                        <span className="site-badge-ready">
                                          {de ? 'Aktiv' : 'Açık'}
                                        </span>
                                        <ArrowRight size={14} aria-hidden="true" />
                                      </>
                                    ) : (
                                      <span className="site-badge-soon">
                                        <Clock size={11} aria-hidden="true" />
                                        <span>{de ? 'Bald' : 'Yakında'}</span>
                                      </span>
                                    )}
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    }

                    return (
                      <button
                        key={topic.id}
                        type="button"
                        disabled={!topic.active}
                        className={`site-topic-row ${
                          topic.active ? 'is-active-lesson' : 'is-upcoming'
                        }`}
                        onClick={() => handleOpenTopic(topic)}
                      >
                        <span className="site-topic-icon">
                          <SectionIcon id={sec.id} />
                        </span>
                        <span className="site-topic-name">
                          {de ? topic.nameDe : topic.nameTr}
                        </span>
                        <span className="site-topic-meta">
                          {topic.active ? (
                            <>
                              <span className="site-badge-ready">
                                {de ? 'Aktiv' : 'Açık'}
                              </span>
                              <ArrowRight size={15} aria-hidden="true" />
                            </>
                          ) : (
                            <span className="site-badge-soon">
                              <Clock size={11} aria-hidden="true" />
                              <span>{de ? 'Bald' : 'Yakında'}</span>
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          ) : (
            <div
              className="site-scroll-list"
              role="tabpanel"
              aria-label={de ? 'Geplante Aktivitäten' : 'Planlanan etkinlikler'}
            >
              <div className="site-activities-notice" role="status">
                <Clock size={16} aria-hidden="true" />
                <span>
                  {de
                    ? 'Aktivitäten und Spiele werden nach Abschluss der Lerninhalte freigeschaltet.'
                    : 'Etkinlikler ve oyunlar, ders içerikleri tamamlandıktan sonra adım adım aktif edilecektir.'}
                </span>
              </div>

              {SITE_ACTIVITIES.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  disabled
                  className="site-activity-tile"
                >
                  <span className="site-activity-icon">
                    <ActivityIcon id={item.id} />
                  </span>
                  <span className="site-activity-copy">
                    <strong>{de ? item.de : item.tr}</strong>
                    <small>{item.hint[lang]}</small>
                  </span>
                  <span className="site-badge-soon">
                    <Clock size={11} aria-hidden="true" />
                    <span>{de ? 'Bald' : 'Yakında'}</span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
