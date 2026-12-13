// Each entry quotes the linked Diyanet publication in its original language.
// The two editions rotate independently so switching languages never invents a translation.
const publishers = new Set([
  'kuran.diyanet.gov.tr', 'hadislerleislam.diyanet.gov.tr', 'www.diyanet.gov.tr',
  'dijital.diyanet.gov.tr', 'webdosya.diyanet.gov.tr', 'dinhizmetleri.diyanet.gov.tr',
]);

function reading(type, text, source, url, excerpt = false) {
  const link = new URL(url);
  if (link.protocol !== 'https:' || !publishers.has(link.host) || link.username || link.password) {
    throw new Error('Diyanet kaynağı gerekli: ' + url);
  }
  return Object.freeze({ type, text, source, url, excerpt });
}

export const HOME_READINGS = Object.freeze([
  reading('verse', 'Yaratan rabbinin adıyla oku!', 'Alak 96/1',
    'https://kuran.diyanet.gov.tr/tefsir/Alak-suresi/6107/1-5-ayet-tefsiri'),
  reading('hadith', 'Sizin en hayırlınız Kur’an’ı öğrenen ve öğretendir.', 'Buhârî, Fezâilü’l-Kur’an, 21',
    'https://www.diyanet.gov.tr/tr-Tr/Kurumsal/Detay/38761'),
  reading('verse', 'Demek ki zorlukla beraber bir kolaylık vardır.', 'İnşirâh 94/5',
    'https://kuran.diyanet.gov.tr/tefsir/İnşirâh-suresi/6095/5-8-ayet-tefsiri'),
  reading('hadith', 'Her iyilik bir sadakadır.', 'Tirmizî, Birr ve Sıla, 45',
    'https://webdosya.diyanet.gov.tr/ramazan/UserFiles/00000000-0000-0000-0000-000000000000/2025/2/26/6531ae6d-dad6-4ff7-909e-7403ffb35646.pdf#page=15', true),
  reading('verse', 'Kim zerre miktarı hayır yapmışsa onu (karşılığını) görür.', 'Zilzâl 99/7',
    'https://kuran.diyanet.gov.tr/tefsir/Zilzâl-suresi/6145/7-8-ayet-tefsiri'),
  reading('hadith', 'Kolaylaştırın, zorlaştırmayın; sevdirin, nefret ettirmeyin.', 'Hadislerle İslâm, 2/561',
    'https://hadislerleislam.diyanet.gov.tr/sayfa.php?CILT=2&SAYFA=561'),
  reading('verse', 'Rabbim! İlmimi arttır', 'Tâhâ 20/114',
    'https://kuran.diyanet.gov.tr/tefsir/Tâhâ-suresi/2461/113-114-ayet-tefsiri', true),
  reading('hadith', 'İnsanlara merhamet etmeyene Allah da merhamet etmez.', 'Buhârî, Tevhîd, 2',
    'https://hadislerleislam.diyanet.gov.tr/sayfa.php?CILT=3&SAYFA=87'),
  reading('verse', 'İyiliğin karşılığı, yalnız iyiliktir.', 'Rahmân 55/60',
    'https://kuran.diyanet.gov.tr/mushaf/kuran-meal-2/rahman-suresi-55/ayet-60/diyanet-isleri-baskanligi-meali-1'),
  reading('hadith', 'Güzel söz sadakadır.', 'Buhârî, Sulh, 11',
    'https://webdosya.diyanet.gov.tr/ramazan/UserFiles/00000000-0000-0000-0000-000000000000/2025/2/20/c1a73eca-af82-453f-9c6e-98d2515d2ec1.pdf#page=86', true),
  reading('verse', 'Rabbinin lutuflarını şükranla an.', 'Duhâ 93/11',
    'https://kuran.diyanet.gov.tr/tefsir/Duhâ-suresi/6088/9-11-ayet-tefsiri'),
  reading('hadith', 'Kuvvetli kişi güreşte rakibini yenen değil, öfkelendiğinde nefsine hâkim olandır.', 'Buhârî, Edeb, 76',
    'https://dijital.diyanet.gov.tr/File/Download?id=6132&path=6132_1.pdf#page=160'),
  reading('verse', 'Bizi dosdoğru yola ilet.', 'Fâtiha 1/6',
    'https://kuran.diyanet.gov.tr/tefsir/Fâtiha-suresi/6/6-ayet-tefsiri'),
  reading('hadith', 'Hiçbiriniz kendisi için istediğini kardeşi için de istemedikçe hakkıyla iman etmiş sayılmaz.', 'Buhârî, Îmân, 7',
    'https://hadislerleislam.diyanet.gov.tr/sayfa.php?CILT=3&SAYFA=80'),
  reading('verse', 'Artık siz beni anın ki ben de sizi anayım. Bana şükredin, bana nankörlük etmeyin!', 'Bakara 2/152',
    'https://kuran.diyanet.gov.tr/kuran?ayet=152&mode=tefsir&sure=2'),
  reading('hadith', 'Din kardeşini güler yüzle karşılamak gibi (tabii) bir iyiliği bile sakın küçük görme!', 'Müslim, Birr, 144',
    'https://webdosya.diyanet.gov.tr/ramazan/UserFiles/00000000-0000-0000-0000-000000000000/2025/2/20/c1a73eca-af82-453f-9c6e-98d2515d2ec1.pdf#page=123'),
]);

export const GERMAN_READINGS = Object.freeze([
  reading('verse', 'Lies im Namen deines Herrn, der erschaffen hat!', 'Al-ʿAlaq 96/1',
    'https://dinhizmetleri.diyanet.gov.tr/Documents/Almanca.pdf#page=49'),
  reading('hadith', 'Die Besten unter euch sind diejenigen, die den heiligen Koran lernen und ihn lehren.', 'Tirmizî, Fedâilü’l-Kur’ân, 15',
    'https://dinhizmetleri.diyanet.gov.tr/Documents/2021%20Y%C4%B1l%C4%B1%20Almanca%20Hutbeler.pdf#page=27'),
  reading('verse', 'Wahrlich, nach der Erschwernis kommt die Erleichterung.', 'Asch-Scharh 94/5',
    'https://dinhizmetleri.diyanet.gov.tr/Documents/Nach%20Jeder%20Schwierigkeit%20Gibt%20Es%20Eine%20Erleichterung.pdf#page=1'),
  reading('hadith', 'Reinheit ist die Hälfte des Glaubens.', 'Freitagspredigten 2019, S. 34',
    'https://dinhizmetleri.diyanet.gov.tr/Documents/2019%20Almanca%20Hutbeler.pdf#page=34'),
  reading('verse', 'Wer Gutes (auch nur) im Gewicht eines Stäubchens getan hat, wird es sehen.', 'Az-Zalzala 99/7',
    'https://dinhizmetleri.diyanet.gov.tr/Documents/2021%20Y%C4%B1l%C4%B1%20Almanca%20Hutbeler.pdf#page=44'),
  reading('hadith', 'Erleichtert es; erschwert es nicht. Überbringt frohe Nachrichten; erzeugt keinen Hass!', 'Buhârî, İlim, 11',
    'https://dinhizmetleri.diyanet.gov.tr/Documents/Lasst%20uns%20ein%20Familiennest%20errichten.pdf#page=1'),
  reading('verse', 'Wisset, dass im Gedenken Allahs die Herzen Ruhe finden.', 'Ar-Raʿd 13/28',
    'https://dinhizmetleri.diyanet.gov.tr/Documents/Almanca%202025.pdf#page=43', true),
  reading('hadith', 'Erbarmt euch derer auf Erden, damit sich die im Himmel auch euch erbarmen.', 'Freitagspredigten 2021, S. 25',
    'https://dinhizmetleri.diyanet.gov.tr/Documents/2021%20Y%C4%B1l%C4%B1%20Almanca%20Hutbeler.pdf#page=25', true),
  reading('verse', 'Allah liebt diejenigen, die Gutes tun.', 'Al-Baqara 2/195',
    'https://dinhizmetleri.diyanet.gov.tr/Documents/Ein%20Muslim%20Verrichtet%20Seine%20Arbeit%20Zuverl%C3%A4ssig%20und%20Sch%C3%B6n.pdf#page=1', true),
  reading('hadith', 'Der Beste von euch ist derjenige, der seine Familie am besten behandelt.', 'Freitagspredigt, 17.05.2024',
    'https://dinhizmetleri.diyanet.gov.tr/Documents/Almanca.pdf#page=21', true),
  reading('verse', 'Leite uns auf den geraden Weg.', 'Al-Fātiha 1/6',
    'https://dinhizmetleri.diyanet.gov.tr/Documents/Die%20Sure%20F%C3%A2tiha%20Der%20Vorspruch%20Des%20Korans.pdf#page=1'),
  reading('hadith', 'Wer an Allah und den Jüngsten Tag glaubt, sollte entweder Gutes sagen oder schweigen.', 'Freitagspredigt, 22.03.2024',
    'https://dinhizmetleri.diyanet.gov.tr/Documents/Ramadan%20Und%20Jenseits-Bewusstsein.pdf#page=1', true),
  reading('verse', 'So gedenkt Meiner, damit Ich eurer gedenke, und danket Mir und verleugnet Mich nicht.', 'Al-Baqara 2/152',
    'https://dinhizmetleri.diyanet.gov.tr/Documents/Dank%20sei%20Dir%2C%20oh%20Schakur%21.pdf#page=1'),
  reading('hadith', 'Keiner von euch wird reifen Glaubens sein, solange er für seinen Bruder nicht das wünscht, was er auch für sich selbst wünscht.', 'Freitagspredigt, 28.04.2023',
    'https://dinhizmetleri.diyanet.gov.tr/Documents/Almanca%202023.pdf#page=18'),
  reading('verse', 'Wahrlich, Allah ist mit den Geduldigen.', 'Al-Baqara 2/153',
    'https://dinhizmetleri.diyanet.gov.tr/Documents/Almanca%202025.pdf#page=13', true),
  reading('hadith', 'Wer sich auf den Weg macht, um Wissen zu erlangen, dem wird Allah den Weg ins Paradies erleichtern.', 'Tirmizî, İlim, 19',
    'https://dinhizmetleri.diyanet.gov.tr/Documents/Allah%20Erleichtert%20Dem%20Wissen-Suchenden%20Den%20Weg%20Ins%20Paradies.pdf#page=1', true),
]);

const memory = {};
const key = lang => 'elifba.homeReading.v1' + (lang === 'de' ? '.de' : '');

export function nextReading(previous, lang = 'tr') {
  const list = lang === 'de' ? GERMAN_READINGS : HOME_READINGS;
  const index = list.findIndex(item => item.url === previous);
  return list[(index + 1) % list.length];
}

export function readingOnEntry(lang = 'tr') {
  let previous = memory[lang];
  try {
    previous = window.localStorage.getItem(key(lang)) || previous;
  } catch {
    // Continue within this session when persistent storage is blocked.
  }
  return nextReading(previous, lang);
}

export function rememberReading(item, lang = 'tr') {
  memory[lang] = item.url;
  try {
    window.localStorage.setItem(key(lang), item.url);
  } catch {
    // The in-memory cursor remains usable.
  }
}
