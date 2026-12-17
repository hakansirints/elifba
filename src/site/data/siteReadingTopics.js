import { TENVIN_LESSONS } from './siteTenvinData.js';
import { SECTION1_EXTRA_LESSONS } from './siteSection1ExtraData.js';

const groups = [
  [32, 'ustun', 'İki Üstün', 'Doppel-Fetha', 'بًا', 'ـً', 'ً'],
  [32, 'esre', 'İki Esre', 'Doppel-Kesra', 'بٍ', 'ـٍ', 'ٍ'],
  [32, 'otre', 'İki Ötre', 'Doppel-Damme', 'بٌ', 'ـٌ', 'ٌ'],
  [34, 'yuvarlak-te', 'Yuvarlak Te', 'Rundes Te', 'ة', 'ة', 'ة'],
  [35, 'ceker', 'Uzatma / Çeker İşareti', 'Das Dehnungszeichen', 'ذٰلِكَ', 'ـٰ', 'ٰٖٗ'],
  [36, 'uzatan-harfler', 'Uzatan Harfler', 'Verlängerungsbuchstaben', 'مُوسٰى', 'ا', 'ٰ'],
  [37, 'hemze', 'Hemze', 'Hamza', 'ء', 'ء', 'ءأإؤئ'],
  [38, 'uzun-he', 'Uzun He (Zamîr)', 'Langes He', 'لَهُ', 'هٗ', 'ٖٗ'],
  [40, 'med-isareti', 'Uzatma (Med) İşareti', 'Das Medd-Zeichen', 'ـٓ', 'ـٓ', 'ٓ'],
  [41, 'lafzatullah', 'Lafzatullah’ın Okunuşu', 'Das Wort Allah', 'اَللّٰهُ', 'ل'],
  [42, 'mukattaa', 'Hurûf-u Mukatta‘a', 'Mukatta‘a-Buchstaben', 'الٓمٓ', 'الٓمٓ', 'ٰٓ'],
  [43, 'el-takisi', 'El-Takısı (Şemsî ve Kamerî)', 'Der El-Artikel', 'اَلْ', 'اَلْ'],
];

const wideReading = new Set(['lafzatullah', 'mukattaa', 'el-takisi']);
const comparisonColumns = { hemze: 4, 'med-isareti': 2, 'el-takisi': 2 };
const entries = groups.flatMap(([page, key, nameTr, nameDe, ar, sign, marks]) => {
  const tenvin = page === 32;
  const lesson = tenvin ? TENVIN_LESSONS[key] : SECTION1_EXTRA_LESSONS[key];
  const route = '/ders/' + (tenvin ? 'tenvin/' : '') + key;
  const id = tenvin ? 'tenvin-' + key : [38, 43].includes(page) ? key + '-kural' : key;
  const reading = key === 'uzun-he' ? SECTION1_EXTRA_LESSONS['uzun-he-ornekler'] : lesson;
  const wideWords = wideReading.has(key);
  return [
    { page, key, id, route, nameTr, nameDe, ar, sign, marks, lesson, reading, tenvin,
      comparisonColumns: comparisonColumns[key], descTr: lesson.subTr, descDe: lesson.subDe, active: true },
    { page, key, id: key === 'uzun-he' ? 'uzun-he-ornekler' : id + '-okuma',
      route: route + (key === 'uzun-he' ? '/ornekler' : '/okuma'), marks, ar, wideWords, groupedReading: key === 'lafzatullah',
      nameTr: (key === 'uzun-he' ? 'Uzun He' : nameTr) + ' · Okuma Örnekleri',
      nameDe: nameDe + ' · Leseübungen', reading, practice: true,
      descTr: 'Örnekleri oku ve dinle.', descDe: 'Lies die Beispiele und höre sie an.', active: true },
  ];
});

entries.push({
  page: 43, key: 'el-takisi-ornekler', id: 'el-takisi-ornekler', route: '/ders/el-takisi/ornekler',
  ar: 'اَلْحَمْدُ', nameTr: 'Bölüm Finali · Okuma Örnekleri', nameDe: 'Teil 1 Abschluss · Leseübungen',
  descTr: '1. bölüm kurallarını 30 okuma örneğiyle pekiştir.',
  descDe: 'Vertiefe die Regeln aus Teil 1 mit 30 Leseübungen.',
  practice: true, wideWords: true, groupedReading: true, active: true, reading: SECTION1_EXTRA_LESSONS['el-takisi-ornekler'],
});

export const READING_TOPICS_BY_ROUTE = new Map(entries.map(entry => [entry.route, entry]));
export const READING_SUBTOPICS_BY_PAGE = {};
for (const { page, id, route, nameTr, nameDe, descTr, descDe, ar, active } of entries) {
  (READING_SUBTOPICS_BY_PAGE[page] ??= []).push({ id, route, nameTr, nameDe, descTr, descDe, ar, active });
}
