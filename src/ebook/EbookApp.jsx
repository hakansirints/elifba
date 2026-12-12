import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { normalizeTheme } from '../utils/themes';
import { assetUrl } from '../utils/urls';
import { navigate } from '../utils/navigation';
import { stopCurrentAudio, subscribeAudio, getAudioSnapshot } from '../utils/audioPlayer';
import BookReader from './components/BookReader';
import ReaderMiniPlayer from './components/ReaderMiniPlayer';
import VideoModal from '../components/common/VideoModal';
import GlassFilters from '../components/common/GlassFilters';
import Link from '../components/common/Link';
import './styles/theme.css';
import './styles/video.css';
import './styles/glass-refraction.css';
import './styles/garden-theme.css';
import './styles/liquid-glass.css';

export default function EbookApp({
  path,
  store,
  setStore,
  storageError,
}) {
  const [pages, setPages] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [video, setVideo] = useState(null);
  const contentRef = useRef(null);

  const lang = store.lang;
  const de = lang === 'de';
  const theme = normalizeTheme(store.theme);
  const audioState = useSyncExternalStore(subscribeAudio, getAudioSnapshot);
  const showBookPlayer =
    audioState.status !== 'idle' &&
    audioState.presentation !== 'activity' &&
    (audioState.presentation !== 'quiet' || audioState.status === 'error');

  const match = path.match(/^\/e-?kitap\/sayfa\/(\d+)$/);
  const entry = path === '/e-kitap' || path === '/ekitap';
  const currentPage = entry ? Math.max(6, store.reader.page) : match ? Number(match[1]) : 6;
  const known = entry || Boolean(match && currentPage >= 6 && currentPage <= 74);

  useEffect(() => {
    if (!entry) return;
    navigate(`/e-kitap/sayfa/${currentPage}`, { replace: true });
  }, [entry, currentPage]);

  useEffect(() => {
    const controller = new AbortController();
    setLoadError(false);
    fetch(assetUrl('data/pages_metadata.json'), { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw Error(r.status);
        return r.json();
      })
      .then((data) => {
        if (!Array.isArray(data) || data.length !== 74) throw Error('Invalid book data');
        setPages(data);
      })
      .catch((e) => {
        if (e.name !== 'AbortError') setLoadError(true);
      });
    return () => controller.abort();
  }, [retry]);

  useEffect(() => {
    stopCurrentAudio();
    window.speechSynthesis?.cancel();
    setVideo(null);
    if (known && !entry) {
      setStore((s) => ({
        ...s,
        lastVisit: { path, at: Date.now() },
        reader: { ...s.reader, page: currentPage },
      }));
    }
    contentRef.current?.focus({ preventScroll: true });
  }, [path]);

  const updateReader = (patch) =>
    setStore((s) => ({
      ...s,
      theme: patch.preferences?.theme ? normalizeTheme(patch.preferences.theme) : s.theme,
      reader: { ...s.reader, ...patch },
    }));

  const openVideo = (v) => {
    stopCurrentAudio();
    setVideo(v);
  };

  let content;
  if (!known) {
    content = (
      <div className="page-shell empty-panel">
        <h1>{de ? 'Seite nicht gefunden' : 'Sayfa bulunamadı'}</h1>
        <Link to="/e-kitap" className="button button-primary">
          {de ? 'Zum Buch' : 'Kitaba dön'}
        </Link>
      </div>
    );
  } else if (loadError) {
    content = (
      <div className="page-shell empty-panel" role="alert">
        <h1>{de ? 'Materialien konnten nicht geladen werden' : 'İçerikler yüklenemedi'}</h1>
        <p>
          {de
            ? 'Prüfe deine Verbindung und versuche es erneut.'
            : 'Bağlantını kontrol edip yeniden deneyebilirsin.'}
        </p>
        <button className="button button-primary" onClick={() => setRetry((n) => n + 1)}>
          {de ? 'Erneut versuchen' : 'Tekrar dene'}
        </button>
      </div>
    );
  } else if (!pages) {
    content = (
      <div className="page-shell empty-panel" role="status">
        {de ? 'Dein Buch wird geladen…' : 'Kitabın yükleniyor…'}
      </div>
    );
  } else {
    content = (
      <BookReader
        pagesData={pages}
        currentPage={currentPage}
        onPageChange={(n) => navigate(`/e-kitap/sayfa/${n}`)}
        onOpenVideo={openVideo}
        lang={lang}
        reader={store.reader}
        onReaderChange={updateReader}
        effects={store.effects}
        onEffectsChange={(effects) => setStore((s) => ({ ...s, effects }))}
        onLangChange={(nextLang) => setStore((s) => ({ ...s, lang: nextLang }))}
      />
    );
  }

  return (
    <div className="platform section-book">
      <GlassFilters />
      <a
        className="skip-link"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          contentRef.current?.focus();
        }}
      >
        {de ? 'Zum Inhalt' : 'İçeriğe geç'}
      </a>
      {storageError && (
        <p className="storage-warning" role="alert">
          {de
            ? 'Dein Browser konnte die Daten nicht speichern.'
            : 'Tarayıcın tercihlerini kaydedemedi.'}
        </p>
      )}
      <main id="main-content" ref={contentRef} tabIndex={-1}>
        {content}
      </main>
      {showBookPlayer && (
        <ReaderMiniPlayer
          state={audioState}
          lang={lang}
          theme={theme}
          onOpenVideo={openVideo}
          onSpeedChange={(speed) =>
            updateReader({ preferences: { ...store.reader.preferences, speed } })
          }
        />
      )}
      {video && (
        <VideoModal
          video={video}
          lang={lang}
          onClose={() => setVideo(null)}
          onJumpToPage={(n) => {
            setVideo(null);
            navigate(`/e-kitap/sayfa/${n}`);
          }}
        />
      )}
    </div>
  );
}
