import { LETTERS, SHAPE_GROUPS, BOOK_ROWS, shuffle } from './alphabetData.js';

export const PAGE_ACTIVITIES = {
  14: [
    {
      id: 'squirrel',
      tr: 'Sincap Harf Avı',
      de: 'Eichhörnchen-Jagd',
      hint: {
        tr: 'Sesi dinle, doğru harfi tutan sincaba veya kunduza tıkla!',
        de: 'Höre den Laut und tippe auf das richtige Eichhörnchen oder den Biber!',
      },
    },
    {
      id: 'makhraj',
      tr: 'Mahreç & Telaffuz',
      de: 'Aussprache & Mahradsch',
      hint: {
        tr: 'Ağız ve boğaz kesitinde harfin çıkış yerini keşfet.',
        de: 'Entdecke die Artikulationsstelle im Mund- und Rachenraum.',
      },
    },
    {
      id: 'pairs',
      tr: 'Eşini bul',
      de: 'Paare finden',
      hint: {
        tr: 'Kartları çevir, harf çiftlerini keşfet!',
        de: 'Karten umdrehen und Buchstabenpaare finden!',
      },
    },
    {
      id: 'trace',
      tr: 'Bütün Harfler',
      de: 'Alle Buchstaben',
      hint: {
        tr: 'Sıralı ve karışık harfleri dinle, patlatarak bul!',
        de: 'Höre die Buchstaben und lasse sie aufploppen!',
      },
    },
  ],
  17: [
    {
      id: 'train',
      tr: 'Harf Treni',
      de: 'Buchstaben-Zug',
      hint: {
        tr: 'Vagonları birleştir: Başta, ortada ve sonda yazılışları trene yerleştir!',
        de: 'Waggons verbinden: Anfangs-, Mittel- und Endform in den Zug setzen!',
      },
    },
    {
      id: 'chameleon',
      tr: 'Harf Bukalemunu',
      de: 'Buchstaben-Chamäleon',
      hint: {
        tr: 'Harfin 4 halini tamamla: Yalnız, başta, ortada ve sonda kıyafetlerini bul!',
        de: 'Die 4 Formen sammeln: Allein, Anfang, Mitte und Ende zuordnen!',
      },
    },
  ],
};

export const activitiesForPage = page => PAGE_ACTIVITIES[page] || [];
export const activityKey = (page, id) => `${page}:${id}`;
const validKeys = new Set(
  Object.entries(PAGE_ACTIVITIES).flatMap(([page, list]) => list.map(a => activityKey(page, a.id)))
);

export function restoreActivityProgress(value) {
  return {
    completed: Array.isArray(value?.completed)
      ? [...new Set(value.completed.filter(id => validKeys.has(id)))]
      : [],
    attempts: Array.isArray(value?.attempts)
      ? value.attempts
          .filter(
            a =>
              a &&
              validKeys.has(a.id) &&
              Number.isInteger(a.total) &&
              a.total > 0 &&
              a.total <= 60 &&
              Number.isInteger(a.correct) &&
              a.correct >= 0 &&
              a.correct <= a.total &&
              Number.isFinite(a.at) &&
              a.at > 0
          )
          .slice(-30)
          .map(({ id, correct, total, at }) => ({ id, correct, total, at }))
      : [],
  };
}

export function finishActivity(progress, page, id, result) {
  const prior = restoreActivityProgress(progress);
  const key = activityKey(page, id);
  return restoreActivityProgress({
    completed: [...prior.completed, key],
    attempts: [...prior.attempts, { id: key, ...result, at: Date.now() }],
  });
}

export const MEMORY_LEVELS = [6, 8, 10];

export function createPairs(page, random = Math.random, pairCount = 6) {
  const count = MEMORY_LEVELS.includes(pairCount) ? pairCount : 6;
  const grouped = shuffle(
    SHAPE_GROUPS.filter(g => g.ids.length > 1 && g.ids.length < 6),
    random
  ).flatMap(g => g.ids.map(id => LETTERS.find(l => l.id === id)));
  const letters = (page === 15 ? grouped : shuffle(LETTERS, random)).slice(0, count);
  return shuffle(
    letters.flatMap(l => [
      { key: `${l.id}-a`, letter: l },
      { key: `${l.id}-b`, letter: l },
    ]),
    random
  );
}

export { BOOK_ROWS };
