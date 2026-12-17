import { SECTIONS_DATA } from '../../data/curriculumData.js';
import { PAGE_ACTIVITIES } from '../../data/bookActivities.js';

/**
 * Ana web sitesi müfredat ve yayın durumu yapılandırması.
 * Her ders içerik sayfası hazır oldukça ACTIVE_TOPIC_ROUTES içine eklenir.
 * E-kitap sayfalarına kesinlikle bağlantı verilmez.
 */
export const ACTIVE_TOPIC_ROUTES = {
  14: '/ders/kuran-harfleri',
  17: '/ders/harf-bicimleri',
  18: '/ders/ustun',
  20: '/ders/esre',
  22: '/ders/otre',
  24: '/ders/med/elif',
  28: '/ders/cezim',
  30: '/ders/sedde',
  32: '/ders/tenvin/ustun',
  34: '/ders/yuvarlak-te',
  35: '/ders/ceker',
  36: '/ders/uzatan-harfler',
  37: '/ders/hemze',
  38: '/ders/uzun-he',
  40: '/ders/med-isareti',
  41: '/ders/lafzatullah',
  42: '/ders/mukattaa',
  43: '/ders/el-takisi',
  47: '/ders/ezan',
};

export const TOPIC_HUB_SLUGS = {
  14: 'kuran-harfleri',
  18: 'harekeler',
  24: 'med',
  28: 'cezim',
  30: 'sedde',
  32: 'tenvin',
  38: 'uzun-he',
  43: 'el-takisi',
};

export const TOPIC_SUBTOPICS = {
  14: [
    {
      id: 'kuran-harfleri-tablo',
      ar: 'ا',
      nameTr: 'Kur’an Harfleri Tablosu',
      nameDe: 'Alphabet-Tabelle',
      descTr: '28 harfi sesli dinle, kalın ve peltek harfleri tanı.',
      descDe: 'Höre alle 28 Buchstaben an und lerne sie kennen.',
      route: '/ders/kuran-harfleri',
      active: true,
    },
    {
      id: 'kuran-harfleri-kurallar',
      ar: 'لا',
      nameTr: 'Harf Kuralları (2 Adım)',
      nameDe: 'Buchstabenregeln (2 Schritte)',
      descTr: 'Kalın, peltek ve kendinden sonrakiyle birleşmeyen harfler.',
      descDe: 'Kräftige, sanfte und nicht verbindende Buchstaben.',
      route: '/ders/kuran-harfleri/kurallar',
      active: true,
    },
    {
      id: 'kuran-harfleri-karisik',
      ar: 'ش',
      nameTr: 'Karışık Okuma',
      nameDe: 'Gemischtes Lesen',
      descTr: 'Harfleri karışık sırada dinleyip hızlıca pekiştir.',
      descDe: 'Übe die Buchstaben in gemischter Reihenfolge.',
      route: '/ders/kuran-harfleri/karisik',
      active: true,
    },
    {
      id: 'kuran-harfleri-bicimler',
      ar: 'بـ',
      nameTr: 'Harflerin Kelime İçindeki Biçimleri',
      nameDe: 'Buchstabenformen im Wort',
      descTr: 'Başta, ortada ve sonda yazılış biçimlerini incele.',
      descDe: 'Formen am Anfang, in der Mitte und am Ende.',
      route: '/ders/harf-bicimleri',
      active: true,
    },
  ],
  18: [
    {
      id: 'ustun-harfler',
      ar: 'بَ',
      nameTr: 'Üstün (Fetha) ve Harfler',
      nameDe: 'Fetha & Buchstaben',
      descTr: 'Harfleri ince e / kalın a sesiyle seslendir.',
      descDe: 'Lies die Buchstaben mit dem kurzen e-/a-Laut.',
      route: '/ders/ustun',
      active: true,
    },
    {
      id: 'ustun-alfabe',
      ar: 'تَ',
      nameTr: 'Üstünlü Harfler Tablosu',
      nameDe: 'Buchstabentabelle mit Fetha',
      descTr: 'Üstünlü harfleri sırayla dinle.',
      descDe: 'Höre die Buchstaben mit Fetha der Reihe nach an.',
      route: '/ders/ustun/alfabe',
      active: true,
    },
    {
      id: 'ustun-ornekler',
      ar: 'كَتَبَ',
      nameTr: 'Üstün ile Okuma Örnekleri',
      nameDe: 'Übungen mit Fetha',
      descTr: 'Üstün harekeli kelimeleri adım adım oku.',
      descDe: 'Leseübungen mit Fetha-Wörtern.',
      route: '/ders/ustun/ornekler',
      active: true,
    },
    {
      id: 'esre-harfler',
      ar: 'بِ',
      nameTr: 'Esre (Kesra) ve Harfler',
      nameDe: 'Kesra & Buchstaben',
      descTr: 'Harfleri ince i / kalın ı sesiyle oku.',
      descDe: 'Lies die Buchstaben mit dem kurzen i-Laut.',
      route: '/ders/esre',
      active: true,
    },
    {
      id: 'esre-alfabe',
      ar: 'تِ',
      nameTr: 'Esreli Harfler Tablosu',
      nameDe: 'Buchstabentabelle mit Kesra',
      descTr: 'Esreli harfleri sırayla dinle.',
      descDe: 'Höre die Buchstaben mit Kesra der Reihe nach an.',
      route: '/ders/esre/alfabe',
      active: true,
    },
    {
      id: 'esre-ornekler',
      ar: 'عَلِمَ',
      nameTr: 'Esre ile Okuma Örnekleri',
      nameDe: 'Übungen mit Kesra',
      descTr: 'Üstün ve esre harekeli kelimeleri pekiştir.',
      descDe: 'Gemischte Wörter mit Fetha und Kesra.',
      route: '/ders/esre/ornekler',
      active: true,
    },
    {
      id: 'otre-harfler',
      ar: 'بُ',
      nameTr: 'Ötre (Damme) ve Harfler',
      nameDe: 'Damme & Buchstaben',
      descTr: 'Harfleri ince ü / kalın u sesiyle seslendir.',
      descDe: 'Lies die Buchstaben mit dem kurzen u-/ü-Laut.',
      route: '/ders/otre',
      active: true,
    },
    {
      id: 'otre-alfabe',
      ar: 'تُ',
      nameTr: 'Ötreli Harfler Tablosu',
      nameDe: 'Buchstabentabelle mit Damme',
      descTr: 'Ötreli harfleri sırayla dinle.',
      descDe: 'Höre die Buchstaben mit Damme der Reihe nach an.',
      route: '/ders/otre/alfabe',
      active: true,
    },
    {
      id: 'otre-ornekler',
      ar: 'كُتِبَ',
      nameTr: 'Ötre ile Okuma Örnekleri',
      nameDe: 'Übungen mit Damme',
      descTr: 'Üç harekeyi bir arada okuyarak ustalaş.',
      descDe: 'Alle drei Vokalzeichen gemeinsam üben.',
      route: '/ders/otre/ornekler',
      active: true,
    },
  ],
  24: [
    {
      id: 'med-elif',
      ar: 'بَا',
      nameTr: 'Med Harfleri · Elif',
      nameDe: 'Medd-Buchstaben · Alif',
      descTr: 'Üstün harekeyi Elif ile bir elif miktarı uzat.',
      descDe: 'Fetha mit vokallosem Elif dehnen.',
      route: '/ders/med/elif',
      active: true,
    },
    {
      id: 'med-elif-okuma',
      ar: 'مَاتَ',
      nameTr: 'Elif ile Okuma Örnekleri',
      nameDe: 'Leseübungen mit Alif',
      descTr: 'Elif ile uzatılan kelimeleri oku.',
      descDe: 'Lies Wörter mit Dehnungs-Alif.',
      route: '/ders/med/elif/okuma',
      active: true,
    },
    {
      id: 'med-ye',
      ar: 'بِى',
      nameTr: 'Med Harfleri · Yâ',
      nameDe: 'Medd-Buchstaben · Ya',
      descTr: 'Esre harekeyi Ye ile uzatarak oku.',
      descDe: 'Kesra mit vokallosem Ye dehnen.',
      route: '/ders/med/ye',
      active: true,
    },
    {
      id: 'med-ye-okuma',
      ar: 'قِيلَ',
      nameTr: 'Yâ ile Okuma Örnekleri',
      nameDe: 'Leseübungen mit Ya',
      descTr: 'Yâ ile uzatılan kelimeleri oku.',
      descDe: 'Lies Wörter mit Dehnungs-Ya.',
      route: '/ders/med/ye/okuma',
      active: true,
    },
    {
      id: 'med-vav',
      ar: 'بُو',
      nameTr: 'Med Harfleri · Vav',
      nameDe: 'Medd-Buchstaben · Waw',
      descTr: 'Ötre harekeyi Vav ile uzatarak oku.',
      descDe: 'Damme mit vokallosem Waw dehnen.',
      route: '/ders/med/vav',
      active: true,
    },
    {
      id: 'med-vav-okuma',
      ar: 'نُوحُ',
      nameTr: 'Vav ile Okuma Örnekleri',
      nameDe: 'Leseübungen mit Waw',
      descTr: 'Vav ile uzatılan kelimeleri oku.',
      descDe: 'Lies Wörter mit Dehnungs-Waw.',
      route: '/ders/med/vav/okuma',
      active: true,
    },
    {
      id: 'med-ornekler',
      ar: 'قَالَ',
      nameTr: 'Med Harfleri ile Karışık Okuma',
      nameDe: 'Gemischtes Lesen mit Medd',
      descTr: 'Üç med harfiyle karışık kelime alıştırmaları.',
      descDe: 'Gemischte Leseübungen mit allen Medd-Buchstaben.',
      route: '/ders/med/ornekler',
      active: true,
    },
  ],
  28: [
    {
      id: 'cezim-tutar',
      ar: 'اَبْ',
      nameTr: 'Cezim (Tutar)',
      nameDe: 'Das Dschezm-Zeichen',
      descTr: 'Önceki harfi cezimli harfe bağlayarak oku.',
      descDe: 'Verbinde den vorherigen Buchstaben mit dem Dschezm.',
      route: '/ders/cezim',
      active: true,
    },
    {
      id: 'cezim-ornekler',
      ar: 'مِنْ',
      nameTr: 'Cezim ile Okuma Örnekleri',
      nameDe: 'Übungen mit Dschezm',
      descTr: 'Cezimli kelimeleri dinleyip akıcı oku.',
      descDe: 'Flüssiges Lesen von Wörtern mit Dschezm.',
      route: '/ders/cezim/ornekler',
      active: true,
    },
  ],
  30: [
    {
      id: 'sedde-kural',
      ar: 'اَبَّ',
      nameTr: 'Şedde (Çift Okuma)',
      nameDe: 'Das Schedde (Verdoppelung)',
      descTr: 'Şeddeli harfi tutarak iki kez seslendir.',
      descDe: 'Verdoppelte Buchstaben klar aussprechen.',
      route: '/ders/sedde',
      active: true,
    },
    {
      id: 'sedde-ornekler',
      ar: 'رَبِّ',
      nameTr: 'Şedde ile Okuma Örnekleri',
      nameDe: 'Übungen mit Schedde',
      descTr: 'Şeddeli kelimelerde pratik yap.',
      descDe: 'Leseübungen für Wörter mit Schedde.',
      route: '/ders/sedde/ornekler',
      active: true,
    },
  ],
  32: [
    {
      id: 'tenvin-ustun',
      ar: 'بًا',
      nameTr: '1. İki Üstün ( ً )',
      nameDe: '1. Doppel-Fetha ( ً )',
      descTr: 'Kelime sonunda en / an sesiyle oku.',
      descDe: 'Auslaut mit -en / -an lesen.',
      route: '/ders/tenvin/ustun',
      active: true,
    },
    {
      id: 'tenvin-esre',
      ar: 'بٍ',
      nameTr: '2. İki Esre ( ٍ )',
      nameDe: '2. Doppel-Kesra ( ٍ )',
      descTr: 'Kelime sonunda in / ın sesiyle oku.',
      descDe: 'Auslaut mit -in lesen.',
      route: '/ders/tenvin/esre',
      active: true,
    },
    {
      id: 'tenvin-otre',
      ar: 'بٌ',
      nameTr: '3. İki Ötre ( ٌ )',
      nameDe: '3. Doppel-Damme ( ٌ )',
      descTr: 'Kelime sonunda ün / un sesiyle oku.',
      descDe: 'Auslaut mit -un / -ün lesen.',
      route: '/ders/tenvin/otre',
      active: true,
    },
  ],
  38: [
    {
      id: 'uzun-he-kural',
      ar: 'لَهُ',
      nameTr: 'Uzun He (Zamîr) Kuralı',
      nameDe: 'Langes He · Regel',
      descTr: 'Zamîr he harfinin uzatılma kuralını öğren.',
      descDe: 'Regel zur Dehnung des langen He.',
      route: '/ders/uzun-he',
      active: true,
    },
    {
      id: 'uzun-he-ornekler',
      ar: 'بِهِ',
      nameTr: 'Uzun He · Okuma Örnekleri',
      nameDe: 'Langes He · Übungen',
      descTr: 'Zamîr içeren kelimeleri dinle ve tekrar et.',
      descDe: 'Leseübungen mit langem He.',
      route: '/ders/uzun-he/ornekler',
      active: true,
    },
  ],
  43: [
    {
      id: 'el-takisi-kural',
      ar: 'اَلْ',
      nameTr: 'El-Takısı (Şemsî & Kamerî)',
      nameDe: 'El-Artikel (Sonnen- & Mondbuchstaben)',
      descTr: 'Şemsî ve kamerî harflerde El-takısının okunuşu.',
      descDe: 'Aussprache des El-Artikels bei Sonnen- & Mondbuchstaben.',
      route: '/ders/el-takisi',
      active: true,
    },
    {
      id: 'el-takisi-ornekler',
      ar: 'اَلْحَمْدُ',
      nameTr: 'Bölüm Finali · Okuma Örnekleri',
      nameDe: 'Teil 1 Abschluss · Leseübungen',
      descTr: '1. Bölümün tüm kurallarını içeren final alıştırmaları.',
      descDe: 'Abschlussübungen für alle Regeln aus Teil 1.',
      route: '/ders/el-takisi/ornekler',
      active: true,
    },
  ],
};

export const SITE_MAIN_SECTIONS = [
  {
    id: 1,
    accent: 'emerald',
    labelTr: '1. Bölüm',
    labelDe: '1. Teil',
    titleTr: 'Kur’an Harfleri',
    titleDe: 'Koranbuchstaben',
    subTr: 'Harfler, harekeler, cezm ve şedde',
    subDe: 'Buchstaben, Vokale, Dschezm & Schedde',
  },
  {
    id: 2,
    accent: 'gold',
    labelTr: '2. Bölüm',
    labelDe: '2. Teil',
    titleTr: 'Namaz Duaları ve Tesbihât',
    titleDe: 'Namaz-Bittgebete & Tesbihât',
    subTr: 'Sübhâneke, Tahiyyât, Salli-Bârik, Kunût',
    subDe: 'Subhâneke, Tahiyyât, Salli-Bârik & Qunût',
  },
  {
    id: 3,
    accent: 'sky',
    labelTr: '3. Bölüm',
    labelDe: '3. Teil',
    titleTr: 'Kısa Namaz Sureleri',
    titleDe: 'Kurze Gebetssuren',
    subTr: 'Fâtiha, İhlâs, Felak, Nâs ve Âyetü’l-Kürsî',
    subDe: 'Fâtiha, Ichlâs, Felaq, Nâs & Âyetul-Kursî',
  },
  {
    id: 4,
    accent: 'plum',
    labelTr: '4. Bölüm',
    labelDe: '4. Teil',
    titleTr: 'Temel Dini Bilgiler (32 Farz)',
    titleDe: 'Religiöses Grundwissen (32 Farz)',
    subTr: 'İslam, iman, abdest ve namazın farzları',
    subDe: 'Säulen des Islam, Wudû & Gebetspflichten',
  },
];

// Alt konu olarak ust basliga tasinan sayfalar ana listede tekrarlanmaz.
const MERGED_SUBTOPIC_PAGES = new Set([17, 20, 22]);

const PARENT_TOPIC_OVERRIDES = {
  18: {
    nameTr: 'Harekeler (Üstün, Esre, Ötre)',
    nameDe: 'Vokalzeichen (Fetha, Kesra, Damme)',
  },
};

// 2. Bölüm konuları sitede ayrı dua başlıkları olarak sunulur (E-kitap verisi değişmez).
const SECTION_2_SITE_TOPICS = [
  { page: 47, nameTr: 'Ezan ve Kâmet', nameDe: 'Der Gebetsruf (Ezan & Kâmet)', route: '/ders/ezan' },
  { page: 49, nameTr: 'Ezan Duası', nameDe: 'Ezan-Bittgebet', route: '/ders/ezan-duasi' },
  { page: 49, nameTr: 'Âmentü Duası', nameDe: 'Âmentu', route: '/ders/amentu' },
  { page: 50, nameTr: 'Sübhâneke', nameDe: 'Subhâneke', route: '/ders/subhaneke' },
  { page: 50, nameTr: 'Et-Tahiyyâtu', nameDe: 'Et-Tahiyyâtu', route: '/ders/ettahiyyatu' },
  { page: 51, nameTr: 'Allâhumme Salli', nameDe: 'Allâhumme Salli', route: '/ders/salli' },
  { page: 51, nameTr: 'Allâhumme Bârik', nameDe: 'Allâhumme Bârik', route: '/ders/barik' },
  { page: 52, nameTr: 'Rabbenâ Âtinâ', nameDe: 'Rabbenâ Âtinâ', route: '/ders/rabbena-atina' },
  { page: 52, nameTr: 'Rabbenağfirlî', nameDe: 'Rabbenaghfirlî', route: '/ders/rabbenagfirli' },
  { page: 53, nameTr: 'Kunût Duası 1', nameDe: 'Qunût-Gebet 1', route: '/ders/kunut-1' },
  { page: 53, nameTr: 'Kunût Duası 2', nameDe: 'Qunût-Gebet 2', route: '/ders/kunut-2' },
  { page: 54, nameTr: 'Namaz Tesbihâtı', nameDe: 'Tesbihât für das Ritualgebet', route: '/ders/tesbihat' },
];

// 3. Bölüm sureleri sitede ayrı konu başlıkları olarak sunulur (E-kitap verisi değişmez).
const SECTION_3_SITE_TOPICS = [
  { page: 60, nameTr: 'Fâtiha Suresi', nameDe: 'Sure Fâtiha', route: '/ders/fatiha' },
  { page: 61, nameTr: 'Fîl Suresi', nameDe: 'Sure Fîl', route: '/ders/fil' },
  { page: 61, nameTr: 'Kureyş Suresi', nameDe: 'Sure Quraysch', route: '/ders/kureys' },
  { page: 62, nameTr: 'Mâûn Suresi', nameDe: 'Sure Mâ‘ûn', route: '/ders/maun' },
  { page: 62, nameTr: 'Kevser Suresi', nameDe: 'Sure Kewser', route: '/ders/kevser' },
  { page: 63, nameTr: 'Kâfirûn Suresi', nameDe: 'Sure Kâfirûn', route: '/ders/kafirun' },
  { page: 63, nameTr: 'Nasr Suresi', nameDe: 'Sure Nasr', route: '/ders/nasr' },
  { page: 64, nameTr: 'Tebbet (Mesed) Suresi', nameDe: 'Sure Tebbet (Mesed)', route: '/ders/tebbet' },
  { page: 64, nameTr: 'İhlâs Suresi', nameDe: 'Sure Ichlâs', route: '/ders/ihlas' },
  { page: 65, nameTr: 'Felak Suresi', nameDe: 'Sure Felaq', route: '/ders/felak' },
  { page: 65, nameTr: 'Nâs Suresi', nameDe: 'Sure Nâs', route: '/ders/nas' },
  { page: 66, nameTr: 'Âyetü’l-Kürsî', nameDe: 'Âyetul-Kursî', route: '/ders/ayetel-kursi' },
];

// 4. Bölüm: Temel Dini Bilgiler (32 Farz)
const SECTION_4_SITE_TOPICS = [
  {
    page: 68,
    nameTr: 'İslam’ın ve İmanın Şartları',
    nameDe: 'Säulen des Islam & Glaubensartikel',
    route: '/ders/islam-iman-sartlari',
  },
  {
    page: 68,
    nameTr: 'Abdest, Gusül ve Teyemmümün Farzları',
    nameDe: 'Pflichten der Gebetswaschung',
    route: '/ders/temizlik-farzlari',
  },
  {
    page: 70,
    nameTr: 'Namazın Farzları (Dışındakiler & İçindekiler)',
    nameDe: 'Pflichten des Ritualgebets',
    route: '/ders/namaz-farzlari',
  },
];

export const SITE_SECTIONS = SECTIONS_DATA.map((sec) => {
  const meta = SITE_MAIN_SECTIONS.find((m) => m.id === sec.id);
  const customList =
    sec.id === 2
      ? SECTION_2_SITE_TOPICS
      : sec.id === 3
      ? SECTION_3_SITE_TOPICS
      : sec.id === 4
      ? SECTION_4_SITE_TOPICS
      : null;
  const sortedTopics = customList
    ? customList.map((topic, index) => ({
        id: `sec-${sec.id}-topic-${index + 1}`,
        page: topic.page,
        lessonNumber: index + 1,
        nameTr: topic.nameTr,
        nameDe: topic.nameDe,
        route: topic.route,
        subtopics: null,
        active: Boolean(topic.route),
      }))
    : [...sec.topics]
          .filter((topic) => !MERGED_SUBTOPIC_PAGES.has(topic.page))
          .sort((a, b) => a.page - b.page)
          .map((topic, index) => {
            const route = ACTIVE_TOPIC_ROUTES[topic.page] || null;
            const subtopics = TOPIC_SUBTOPICS[topic.page] || null;
            const hubSlug = subtopics?.length ? (TOPIC_HUB_SLUGS[topic.page] || `konu-${topic.page}`) : null;
            const hubRoute = hubSlug ? `/konu/${hubSlug}` : null;
            const override = PARENT_TOPIC_OVERRIDES[topic.page];
            return {
              id: `sec-${sec.id}-topic-${index + 1}`,
              page: topic.page,
              lessonNumber: index + 1,
              nameTr: override?.nameTr || topic.nameTr,
              nameDe: override?.nameDe || topic.nameDe,
              route,
              hubSlug,
              hubRoute,
              subtopics,
              active: Boolean(route || subtopics?.some((st) => st.active)),
            };
          });

  return {
    id: sec.id,
    accent: meta?.accent || 'emerald',
    titleTr: sec.titleTr,
    titleDe: sec.titleDe,
    topics: sortedTopics,
  };
});

export const TOTAL_SITE_TOPICS = SITE_SECTIONS.reduce((sum, s) => sum + s.topics.length, 0);
export const ACTIVE_SITE_TOPICS = SITE_SECTIONS.reduce(
  (sum, s) => sum + s.topics.filter((t) => t.active).length,
  0
);

export const SITE_ACTIVE_LESSONS = SITE_SECTIONS.flatMap((sec) =>
  sec.topics.flatMap((topic) => {
    if (Array.isArray(topic.subtopics) && topic.subtopics.length > 0) {
      return topic.subtopics
        .filter((st) => st.active && st.route)
        .map((st) => ({
          id: st.id,
          route: st.route,
          nameTr: st.nameTr,
          nameDe: st.nameDe,
          groupTr: topic.nameTr,
          groupDe: topic.nameDe,
          sectionId: sec.id,
          page: topic.page,
        }));
    }
    if (topic.active && topic.route) {
      return [
        {
          id: topic.id,
          route: topic.route,
          nameTr: topic.nameTr,
          nameDe: topic.nameDe,
          groupTr: sec.titleTr,
          groupDe: sec.titleDe,
          sectionId: sec.id,
          page: topic.page,
        },
      ];
    }
    return [];
  })
);

const ACTIVITY_ACCENTS = {
  squirrel: 'coral',
  makhraj: 'sky',
  pairs: 'gold',
  trace: 'emerald',
  quiz: 'gold',
  train: 'sky',
};

function buildPlannedActivities() {
  const pages = Object.keys(PAGE_ACTIVITIES)
    .map(Number)
    .sort((a, b) => a - b);

  const items = [];
  const seenIds = new Set();
  for (const page of pages) {
    for (const act of PAGE_ACTIVITIES[page]) {
      if (seenIds.has(act.id)) continue;
      seenIds.add(act.id);
      items.push({
        key: `act-${page}-${act.id}`,
        id: act.id,
        tr: act.tr,
        de: act.de,
        hint: act.hint,
        accent: ACTIVITY_ACCENTS[act.id] || 'emerald',
        route: `/etkinlik/${page}/${act.id}`,
        active: true,
      });
    }
    if (page === 14) {
      seenIds.add('quiz');
      items.push({
        key: 'quiz-letters',
        id: 'quiz',
        tr: 'Harf Testi (10 Soru)',
        de: 'Buchstaben-Quiz (10 Fragen)',
        hint: {
          tr: '10 soruluk renkli harf yarışması!',
          de: 'Buntes Buchstaben-Quiz mit 10 Fragen!',
        },
        accent: ACTIVITY_ACCENTS.quiz,
        route: '/etkinlik/harf-testi',
        active: true,
      });
    }
  }
  items.push(
    {
      key: 'kunut-ladder',
      id: 'kunut_ladder',
      tr: 'Kunût · Yankı Merdiveni',
      de: 'Qunût · Echo-Treppe',
      hint: {
        tr: 'Türkçe okunuşla basamak basamak dinle ve tekrarla!',
        de: 'Schritt für Schritt hören und nachsprechen!',
      },
      accent: 'emerald',
      route: '/etkinlik/kunut/ladder',
      active: true,
    },
    {
      key: 'kunut-train',
      id: 'kunut_train',
      tr: 'Kunût · Dua Treni',
      de: 'Qunût · Bittgebet-Zug',
      hint: {
        tr: 'Karışık Türkçe kelimeleri doğru sırayla vagonlara diz!',
        de: 'Ordne die Wörter in der richtigen Reihenfolge!',
      },
      accent: 'sky',
      route: '/etkinlik/kunut/train',
      active: true,
    },
    {
      key: 'kunut-eraser',
      id: 'kunut_eraser',
      tr: 'Kunût · Sihirli Silgi',
      de: 'Qunût · Zauberradierer',
      hint: {
        tr: 'Kelimeleri kademeli gizleyerek ezberini test et!',
        de: 'Wörter schrittweise verdecken und auswendig üben!',
      },
      accent: 'plum',
      route: '/etkinlik/kunut/eraser',
      active: true,
    }
  );
  return items;
}

export function findTopicByHubSlug(slug) {
  if (!slug) return null;
  for (const sec of SITE_SECTIONS) {
    const topic = sec.topics.find((t) => t.hubSlug === slug || t.id === slug);
    if (topic) return { section: sec, topic };
  }
  return null;
}

export function findLessonTrail(route) {
  if (!route) return null;
  const flatTopics = SITE_SECTIONS.flatMap((sec) =>
    sec.topics.map((topic) => ({ section: sec, topic }))
  );

  for (let i = 0; i < flatTopics.length; i += 1) {
    const { section, topic } = flatTopics[i];
    const nextEntry = flatTopics[i + 1] || null;
    const nextTopicRoute = nextEntry
      ? nextEntry.topic.hubRoute || nextEntry.topic.route
      : null;

    if (Array.isArray(topic.subtopics) && topic.subtopics.length > 0) {
      const subIdx = topic.subtopics.findIndex((st) => st.route === route);
      if (subIdx >= 0) {
        return {
          scope: 'topic',
          section,
          topic,
          parentRoute: topic.hubRoute || `/?bolum=${section.id}`,
          parentLabelTr: topic.nameTr,
          parentLabelDe: topic.nameDe,
          hubRoute: topic.hubRoute || null,
          siblings: topic.subtopics,
          siblingIndex: subIdx,
          isLastInTopic: subIdx === topic.subtopics.length - 1,
          nextTopicRoute,
          nextTopicNameTr: nextEntry?.topic.nameTr || null,
          nextTopicNameDe: nextEntry?.topic.nameDe || null,
        };
      }
    } else if (topic.route === route) {
      // Section-level trail: show all active topics in this section
      const secMeta = SITE_MAIN_SECTIONS.find((m) => m.id === section.id);
      const secSiblings = section.topics
        .filter((t) => t.active && (t.route || t.hubRoute))
        .map((t) => ({
          id: t.id,
          nameTr: t.nameTr,
          nameDe: t.nameDe,
          route: t.route || t.hubRoute,
          hubRoute: t.hubRoute || null,
          subtopics: t.subtopics || null,
        }));
      const secIdx = secSiblings.findIndex((t) => t.id === topic.id);
      const nextSection = SITE_SECTIONS.find((s) => s.id === section.id + 1) || null;
      const nextSecFirst = nextSection?.topics?.[0] || null;
      return {
        scope: 'section',
        section,
        topic,
        parentRoute: `/?bolum=${section.id}`,
        parentLabelTr: secMeta?.labelTr || section.titleTr,
        parentLabelDe: secMeta?.labelDe || section.titleDe,
        hubRoute: null,
        siblings: secSiblings,
        siblingIndex: secIdx,
        isLastInTopic: secIdx === secSiblings.length - 1,
        nextTopicRoute: nextSecFirst ? (nextSecFirst.hubRoute || nextSecFirst.route) : null,
        nextTopicNameTr: nextSection?.titleTr || null,
        nextTopicNameDe: nextSection?.titleDe || null,
      };
    }
  }
  return null;
}

export function findNextResumeLesson(sectionId, progress) {
  const lessons = SITE_ACTIVE_LESSONS.filter((l) => l.sectionId === sectionId);
  if (!lessons.length) return null;
  const lessonMap = progress?.lessons || {};
  const hasAny = lessons.some((l) => lessonMap[l.route]);
  if (!hasAny) {
    return { lesson: lessons[0], mode: 'start', index: 0, total: lessons.length };
  }
  const firstUnfinishedIdx = lessons.findIndex((l) => lessonMap[l.route]?.status !== 'done');
  if (firstUnfinishedIdx === -1) {
    return { lesson: lessons[0], mode: 'review', index: 0, total: lessons.length };
  }
  return {
    lesson: lessons[firstUnfinishedIdx],
    mode: 'resume',
    index: firstUnfinishedIdx,
    total: lessons.length,
  };
}

/**
 * Merkezi Ders -> Etkinlik eşleştirme tablosu.
 * Yeni bir etkinlik eklendiğinde sadece ilgili ders rotasına anahtarını eklemek yeterlidir;
 * hem ders alt barında hem de Alt Konu Merkezi sayfasında otomatik görünür.
 */
export const LESSON_ACTIVITIES = {
  '/ders/kuran-harfleri': ['act-14-makhraj', 'act-14-trace', 'act-14-pairs'],
  '/ders/kuran-harfleri/kurallar': ['quiz-letters'],
  '/ders/kuran-harfleri/karisik': ['act-14-trace', 'act-14-squirrel'],
  '/ders/harf-bicimleri': ['act-17-train'],
  '/ders/kunut-1': ['kunut-ladder', 'kunut-train', 'kunut-eraser'],
  '/ders/kunut-2': ['kunut-ladder', 'kunut-train', 'kunut-eraser'],
};

const activityOrder = new Map(
  [...new Set(SITE_ACTIVE_LESSONS.flatMap(({ route }) => LESSON_ACTIVITIES[route] || []))]
    .map((key, index) => [key, index]),
);

export const SITE_ACTIVITIES = buildPlannedActivities()
  .sort((a, b) => (activityOrder.get(a.key) ?? activityOrder.size) - (activityOrder.get(b.key) ?? activityOrder.size))
  .map((activity, index) => ({ ...activity, number: index + 1 }));

export function activityTitle(activity, lang) {
  return `${String(activity.number).padStart(2, '0')}. ${activity[lang]}`;
}

const ACTIVITY_BY_KEY = new Map(SITE_ACTIVITIES.map((a) => [a.key, a]));

export function lessonActivityDefaults(route) {
  if (route === '/ders/kunut-2') return { dua: 'kunut2' };
  if (route === '/ders/kunut-1') return { dua: 'kunut1' };
  if (route === '/ders/kuran-harfleri/karisik') return { stage: 2 };
  return {};
}

export function getLessonActivities(route) {
  const keys = LESSON_ACTIVITIES[route];
  if (!Array.isArray(keys) || !keys.length) return [];
  return keys.map(key => ACTIVITY_BY_KEY.get(key)).filter(item => item && item.active !== false);
}

export function getTopicActivities(topic) {
  if (!topic) return [];
  const routes = Array.isArray(topic.subtopics) && topic.subtopics.length > 0
    ? topic.subtopics.map((st) => st.route).filter(Boolean)
    : topic.route ? [topic.route] : [];
  const seen = new Set();
  const list = [];
  for (const r of routes) {
    for (const act of getLessonActivities(r)) {
      if (!seen.has(act.key)) {
        seen.add(act.key);
        list.push(act);
      }
    }
  }
  return list;
}

export function getNextStepForLesson(route) {
  const trail = findLessonTrail(route);
  if (!trail) return null;
  if (trail.scope === 'topic' && trail.siblings && trail.siblingIndex >= 0 && trail.siblingIndex < trail.siblings.length - 1) {
    const nextSub = trail.siblings[trail.siblingIndex + 1];
    return {
      route: nextSub.route,
      labelTr: nextSub.nameTr,
      labelDe: nextSub.nameDe,
      isNextTopic: false,
    };
  }
  if (trail.nextTopicRoute) {
    return {
      route: trail.nextTopicRoute,
      labelTr: trail.nextTopicNameTr || 'Sonraki Konu',
      labelDe: trail.nextTopicNameDe || 'Nächstes Thema',
      isNextTopic: true,
    };
  }
  return null;
}
