import React, { Suspense, lazy, useEffect, useState } from 'react';
import { normalizeTheme, isDarkTheme } from './utils/themes.js';
import { navigate, useRoute } from './utils/navigation.js';
import { emptyStore, readStore, STORE_KEY } from './utils/learningStore.js';
import { sfx } from './utils/audioPlayer.js';
import SiteApp from './site/SiteApp.jsx';

// E-kitap tamamen izole ve lazy-loaded olarak tutulur (/ekitap).
// Site tamamlandiginda src/ebook klasoru ve asagidaki isEbookRoute dali kaldirilabilir.
const EbookApp = lazy(() => import('./ebook/EbookApp.jsx'));

export default function App() {
  const route = useRoute();
  const path = route.split('?')[0].replace(/\/$/, '') || '/';

  const [store, setStore] = useState(() => {
    try {
      return readStore(window.localStorage);
    } catch {
      return emptyStore();
    }
  });
  const [storageError, setStorageError] = useState(false);

  const lang = store.lang;
  const de = lang === 'de';
  const theme = normalizeTheme(store.theme);

  // Eski tarayici / mobil yer imlerinden gelen /e-kitap* adreslerini yeni anasayfaya yonlendir.
  const isLegacyEbookUrl = /^\/e-kitap(\/|$)/.test(path);
  useEffect(() => {
    if (isLegacyEbookUrl) {
      navigate('/', { replace: true });
    }
  }, [isLegacyEbookUrl]);

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(store));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [store]);

  useEffect(() => {
    document.documentElement.lang = lang;
    sfx.enabled = store.effects !== false;
  }, [lang, store.effects]);

  useEffect(() => {
    const dark = isDarkTheme(theme);
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.scheme = dark ? 'dark' : 'light';
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  }, [theme]);

  const isEbookRoute = /^\/ekitap(\/|$)/.test(path);

  if (isEbookRoute) {
    return (
      <Suspense
        fallback={
          <div className="page-shell empty-panel" role="status">
            {de ? 'E-Buch wird geladen…' : 'E-kitap yükleniyor…'}
          </div>
        }
      >
        <EbookApp
          path={path}
          store={store}
          setStore={setStore}
          storageError={storageError}
        />
      </Suspense>
    );
  }

  return (
    <SiteApp
      path={isLegacyEbookUrl ? '/' : path}
      store={store}
      setStore={setStore}
      storageError={storageError}
    />
  );
}
