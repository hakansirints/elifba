// The references point to the full verse or narration. Short extracts are marked in the UI.
function verse(tr, de, surah, reference, path, excerpt = false) {
  return {
    type: 'verse', tr, de, excerpt,
    source: { tr: surah[0] + ' ' + reference, de: surah[1] + ' ' + reference },
    url: 'https://kuran.diyanet.gov.tr/' + path,
  };
}

function hadith(tr, de, number, excerpt = false, collection = 'bukhari') {
  const bukhari = collection === 'bukhari';
  return {
    type: 'hadith', tr, de, excerpt,
    source: {
      tr: (bukhari ? 'Buhârî' : 'Müslim') + ', ' + number,
      de: (bukhari ? 'Al-Buchārī' : 'Muslim') + ', ' + number,
    },
    url: 'https://sunnah.com/' + collection + ':' + number,
  };
}

export const HOME_READINGS = [
  verse('Yaratan rabbinin adıyla oku!', 'Lies im Namen deines Herrn, der erschaffen hat!',
    ['Alak', 'Al-ʿAlaq'], '96/1', 'tefsir/Alak-suresi/6107/1-5-ayet-tefsiri'),
  hadith('Sizin en hayırlınız, Kur’an’ı öğrenen ve öğretendir.',
    'Die Besten unter euch sind diejenigen, die den Koran lernen und lehren.', 5027),
  verse('Demek ki zorlukla beraber bir kolaylık vardır.', 'Mit der Schwierigkeit kommt auch Erleichterung.',
    ['İnşirâh', 'Asch-Scharh'], '94/5', 'tefsir/İnşirâh-suresi/6095/5-8-ayet-tefsiri'),
  hadith('Her iyilik bir sadakadır.', 'Jede gute Tat ist eine Spende.', 6021),
  verse('Kim zerre miktarı hayır yapmışsa onu (karşılığını) görür.',
    'Wer auch nur das Gewicht eines Stäubchens Gutes tut, wird es sehen.',
    ['Zilzâl', 'Az-Zalzala'], '99/7', 'tefsir/Zilzâl-suresi/6145/7-8-ayet-tefsiri'),
  hadith('Kolaylaştırın, zorlaştırmayın. Müjdeleyin, nefret ettirmeyin.',
    'Macht es leicht und nicht schwer. Überbringt frohe Botschaft und schreckt niemanden ab.', 69),
  verse('Rabbim! İlmimi arttır', 'Mein Herr, mehre mein Wissen!',
    ['Tâhâ', 'Tā-Hā'], '20/114', 'tefsir/Tâhâ-suresi/2461/113-114-ayet-tefsiri', true),
  hadith('Merhamet etmeyene merhamet edilmez.', 'Wer kein Erbarmen zeigt, dem wird kein Erbarmen zuteil.', 6013),
  verse('İyiliğin karşılığı, yalnız iyiliktir.', 'Gutes wird mit Gutem belohnt.',
    ['Rahmân', 'Ar-Rahmān'], '55/60', 'mushaf/kuran-tefsir-1/rahman-suresi-55/ayet-60/diyanet-isleri-baskanligi-meali-1'),
  hadith('Güzel söz de sadakadır.', 'Auch ein gutes Wort ist eine Spende.', 2989, true),
  verse('Rabbinin lutuflarını şükranla an.', 'Sprich voller Dankbarkeit von den Gaben deines Herrn.',
    ['Duhâ', 'Ad-Duhā'], '93/11', 'tefsir/Duhâ-suresi/6088/9-11-ayet-tefsiri'),
  hadith('Güçlü kişi, güreşte rakibini yenen değil, öfkelendiğinde kendine hâkim olandır.',
    'Stark ist nicht, wer im Ringen siegt, sondern wer sich im Zorn beherrscht.', 6114),
  verse('Bizi dosdoğru yola ilet.', 'Führe uns den geraden Weg.',
    ['Fâtiha', 'Al-Fātiha'], '1/6', 'tefsir/Fâtiha-suresi/6/6-ayet-tefsiri'),
  hadith('Sizden biriniz kendisi için istediğini kardeşi için de istemedikçe tam iman etmiş olmaz.',
    'Euer Glaube ist erst vollkommen, wenn ihr für euren Bruder wünscht, was ihr für euch selbst wünscht.', 13),
  verse('Artık siz beni anın ki ben de sizi anayım. Bana şükredin, bana nankörlük etmeyin!',
    'Gedenkt Meiner, so gedenke Ich eurer. Seid Mir dankbar und nicht undankbar!',
    ['Bakara', 'Al-Baqara'], '2/152', 'mushaf/kuran-tefsir-1/Bakara-Sûresi-2/ayet-146/kuran-yolu-meali-5'),
  hadith('Kardeşini güler yüzle karşılamak bile olsa hiçbir iyiliği küçük görme.',
    'Unterschätze keine gute Tat, selbst wenn du deinem Bruder nur mit einem Lächeln begegnest.', 2626, false, 'muslim'),
];

// Reading and saving are separate so a StrictMode render never advances the sequence twice.
const key = 'elifba.homeReading.v1';
let lastInMemory;

export function nextReading(previous) {
  const index = HOME_READINGS.findIndex(item => item.url === previous);
  return HOME_READINGS[(index + 1) % HOME_READINGS.length];
}

export function readingOnEntry() {
  let previous = lastInMemory;
  try {
    previous = window.localStorage.getItem(key) || previous;
  } catch {
    // In restricted browsers, continue within this page session.
  }
  return nextReading(previous);
}

export function rememberReading(item) {
  lastInMemory = item.url;
  try {
    window.localStorage.setItem(key, item.url);
  } catch {
    // The rest of the lesson app works without persistent storage.
  }
}
