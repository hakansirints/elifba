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

export const TOPIC_SUBTOPICS = {
  14: [
    {
      id: 'kuran-harfleri-tablo',
      nameTr: 'Kur’an Harfleri Tablosu',
      nameDe: 'Alphabet-Tabelle',
      route: '/ders/kuran-harfleri',
      active: true,
    },
    {
      id: 'kuran-harfleri-kurallar',
      nameTr: 'Harf Kuralları (5 Adım)',
      nameDe: 'Buchstabenregeln (5 Schritte)',
      route: '/ders/kuran-harfleri/kurallar',
      active: true,
    },
    {
      id: 'kuran-harfleri-karisik',
      nameTr: 'Karışık Okuma',
      nameDe: 'Gemischtes Lesen',
      route: '/ders/kuran-harfleri/karisik',
      active: true,
    },
    {
      id: 'kuran-harfleri-bicimler',
      nameTr: 'Harflerin Kelime İçindeki Biçimleri',
      nameDe: 'Buchstabenformen im Wort',
      route: '/ders/harf-bicimleri',
      active: true,
    },
  ],
  18: [
    {
      id: 'ustun-harfler',
      nameTr: 'Üstün (Fetha) ve Harfler',
      nameDe: 'Fetha & Buchstaben',
      route: '/ders/ustun',
      active: true,
    },
    {
      id: 'ustun-ornekler',
      nameTr: 'Üstün ile Okuma Örnekleri',
      nameDe: 'Übungen mit Fetha',
      route: '/ders/ustun/ornekler',
      active: true,
    },
    {
      id: 'esre-harfler',
      nameTr: 'Esre (Kesra) ve Harfler',
      nameDe: 'Kesra & Buchstaben',
      route: '/ders/esre',
      active: true,
    },
    {
      id: 'esre-ornekler',
      nameTr: 'Esre ile Okuma Örnekleri',
      nameDe: 'Übungen mit Kesra',
      route: '/ders/esre/ornekler',
      active: true,
    },
    {
      id: 'otre-harfler',
      nameTr: 'Ötre (Damme) ve Harfler',
      nameDe: 'Damme & Buchstaben',
      route: '/ders/otre',
      active: true,
    },
    {
      id: 'otre-ornekler',
      nameTr: 'Ötre ile Okuma Örnekleri',
      nameDe: 'Übungen mit Damme',
      route: '/ders/otre/ornekler',
      active: true,
    },
  ],
  24: [
    {
      id: 'med-elif',
      nameTr: '1. Harekesiz ا',
      nameDe: '1. Dehnungs-ا',
      route: '/ders/med/elif',
      active: true,
    },
    {
      id: 'med-ye',
      nameTr: '2. Harekesiz ى',
      nameDe: '2. Dehnungs-ى',
      route: '/ders/med/ye',
      active: true,
    },
    {
      id: 'med-vav',
      nameTr: '3. Harekesiz و',
      nameDe: '3. Dehnungs-و',
      route: '/ders/med/vav',
      active: true,
    },
    {
      id: 'med-ornekler',
      nameTr: 'Med ile Okuma Örnekleri',
      nameDe: 'Übungen mit Medd',
      route: '/ders/med/ornekler',
      active: true,
    },
  ],
  28: [
    {
      id: 'cezim-tutar',
      nameTr: 'Cezim (Tutar)',
      nameDe: 'Das Dschezm-Zeichen',
      route: '/ders/cezim',
      active: true,
    },
    {
      id: 'cezim-ornekler',
      nameTr: 'Cezim ile Okuma Örnekleri',
      nameDe: 'Übungen mit Dschezm',
      route: '/ders/cezim/ornekler',
      active: true,
    },
  ],
  30: [
    {
      id: 'sedde-kural',
      nameTr: 'Şedde (Çift Okuma)',
      nameDe: 'Das Schedde (Verdoppelung)',
      route: '/ders/sedde',
      active: true,
    },
    {
      id: 'sedde-ornekler',
      nameTr: 'Şedde ile Okuma Örnekleri',
      nameDe: 'Übungen mit Schedde',
      route: '/ders/sedde/ornekler',
      active: true,
    },
  ],
  32: [
    {
      id: 'tenvin-ustun',
      nameTr: '1. İki Üstün ( ً )',
      nameDe: '1. Doppel-Fetha ( ً )',
      route: '/ders/tenvin/ustun',
      active: true,
    },
    {
      id: 'tenvin-esre',
      nameTr: '2. İki Esre ( ٍ )',
      nameDe: '2. Doppel-Kesra ( ٍ )',
      route: '/ders/tenvin/esre',
      active: true,
    },
    {
      id: 'tenvin-otre',
      nameTr: '3. İki Ötre ( ٌ )',
      nameDe: '3. Doppel-Damme ( ٌ )',
      route: '/ders/tenvin/otre',
      active: true,
    },
  ],
  38: [
    {
      id: 'uzun-he-kural',
      nameTr: 'Uzun He (Zamîr) Kuralı',
      nameDe: 'Langes He · Regel',
      route: '/ders/uzun-he',
      active: true,
    },
    {
      id: 'uzun-he-ornekler',
      nameTr: 'Uzun He · Okuma Örnekleri',
      nameDe: 'Langes He · Übungen',
      route: '/ders/uzun-he/ornekler',
      active: true,
    },
  ],
  43: [
    {
      id: 'el-takisi-kural',
      nameTr: 'El-Takısı (Şemsî & Kamerî)',
      nameDe: 'El-Artikel (Sonnen- & Mondbuchstaben)',
      route: '/ders/el-takisi',
      active: true,
    },
    {
      id: 'el-takisi-ornekler',
      nameTr: 'Bölüm Finali · Okuma Örnekleri',
      nameDe: 'Teil 1 Abschluss · Leseübungen',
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
    titleTr: 'Elifba ve Kur’an Harfleri',
    titleDe: 'Elifba & Koranbuchstaben',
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
            const override = PARENT_TOPIC_OVERRIDES[topic.page];
            return {
              id: `sec-${sec.id}-topic-${index + 1}`,
              page: topic.page,
              lessonNumber: index + 1,
              nameTr: override?.nameTr || topic.nameTr,
              nameDe: override?.nameDe || topic.nameDe,
              route,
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
  recognize: 'gold',
  listen: 'emerald',
  pairs: 'gold',
  trace: 'emerald',
  quiz: 'gold',
  similar: 'coral',
  grid: 'sky',
  train: 'sky',
  chameleon: 'coral',
  detective: 'gold',
  puzzle: 'emerald',
};

function buildPlannedActivities() {
  const pages = Object.keys(PAGE_ACTIVITIES)
    .map(Number)
    .sort((a, b) => a - b);

  const items = [];
  const seenIds = new Set();
  for (const page of pages) {
    if (page === 15) {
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

export const SITE_ACTIVITIES = buildPlannedActivities();
