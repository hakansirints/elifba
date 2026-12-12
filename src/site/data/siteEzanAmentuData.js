/**
 * 2. Bölüm — Ezan Duası ve Âmentü verileri (Diyanet / DITIB kaynağı).
 */

export const PRAYER49_STEPS = [
  {
    id: 'ezan-duasi',
    tabTr: '1. Ezan Duası',
    tabDe: '1. Ezan-Bittgebet',
    noteTr: 'Ezan bittikten hemen sonra okunan dua. Önce okunuşunu takip et, sonra Arapçasını dinleyip tekrarla.',
    noteDe: 'Das Bittgebet direkt nach dem Gebetsruf (Ezan). Folge zuerst der Aussprache und höre dann den arabischen Text.',
    audio: {
      arabic: 'assets/audio/arabic/ezanduarp.mp3',
      meaningTr: 'assets/audio/turkish/ezanduatr.mp3',
      meaningDe: 'assets/audio/german/ezanduade.mp3',
    },
    phrases: [
      {
        id: 'ed-1',
        okunusTr: 'Allâhümme rabbe hâzihi’d-da‘veti’t-tâmmeh.',
        okunusDe: 'Allâhumme rabbe hâzihi d-da‘weti t-tâmmeh.',
        ar: 'اَللّٰهُمَّ رَبَّ هٰذِهِ الدَّعْوَةِ التَّامَّةِ',
        meanTr: 'Allah’ım! Ey bu tam davetin (ezanın)',
        meanDe: 'O Allah, Herr dieses vollendeten Aufrufs',
      },
      {
        id: 'ed-2',
        okunusTr: 'Ve’s-salâti’l-kâimeh.',
        okunusDe: 'We s-salâti l-qâimeh.',
        ar: 'وَالصَّلَاةِ الْقَائِمَةِ',
        meanTr: 've kılınacak namazın Rabbi,',
        meanDe: 'und des bevorstehenden Ritualgebets,',
      },
      {
        id: 'ed-3',
        okunusTr: 'Âti Muhammedeni’l-vesîlete ve’l-fadîleh.',
        okunusDe: 'Âti Muhammedeni l-wesîlete we l-fadîleh.',
        ar: 'اٰتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ',
        meanTr: 'Muhammed’e (s) vesile ve fazilet ver.',
        meanDe: 'gib Muhammed Rang und Stellung.',
      },
      {
        id: 'ed-4',
        okunusTr: 'Veb‘ashü makâmen mahmûdeni’llezî ve‘adteh.',
        okunusDe: 'Web‘ashu maqâmen mahmûdeni llezî we‘adteh.',
        ar: 'وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِى وَعَدْتَهُ',
        meanTr: 'Onu kendisine vaat ettiğin makam-ı mahmuda ulaştır.',
        meanDe: 'Und erhöhe ihn auf den rühmlichen Rang, den Du ihm versprochen hast.',
      },
      {
        id: 'ed-5',
        okunusTr: 'İnneke lâ tuhlifü’l-mî‘âd.',
        okunusDe: 'İnneke lâ tuchlifu l-mî‘âd.',
        ar: 'اِنَّكَ لَا تُخْلِفُ الْمِيعَادَ',
        meanTr: 'Muhakkak ki sen vaadinden dönmezsin.',
        meanDe: 'Du brichst dein Versprechen nie.',
        span2: true,
      },
    ],
    fullMeaningTr:
      'Allah’ım! Ey bu tam davetin ve kılınacak namazın Rabbi, Muhammed’e (s) vesile ve fazilet ver. Onu kendisine vaat ettiğin makam-ı mahmuda ulaştır. Muhakkak ki sen vaadinden dönmezsin.',
    fullMeaningDe:
      'O Allah, Herr dieses vollendeten Aufrufs und des bevorstehenden Ritualgebets, gib Muhammed Rang und Stellung. Und erhöhe ihn auf den rühmlichen Rang, den Du ihm versprochen hast. Du brichst dein Versprechen nie.',
  },
  {
    id: 'amentu',
    tabTr: '2. Âmentü Duası',
    tabDe: '2. Âmentu',
    noteTr: 'İmanın 6 şartını ve Kelime-i Şehâdet’i bir arada öğreten iman duası. Alttaki şartlara dokunarak duadaki yerini görebilirsin.',
    noteDe: 'Das Glaubensbekenntnis (Âmentu) mit den 6 Glaubensartikeln und der Schahâda. Tippe unten auf einen Artikel, um ihn im Text zu markieren.',
    audio: {
      arabic: 'assets/audio/arabic/amentuarp.mp3',
      meaningTr: 'assets/audio/turkish/amenttr.mp3',
      meaningDe: 'assets/audio/german/amentude.mp3',
    },
    phrases: [
      {
        id: 'am-1',
        okunusTr: 'Âmentü billâhi ve melâiketihî',
        okunusDe: 'Âmentu billâhi we melâiketihî',
        ar: 'اٰمَنْتُ بِاللّٰهِ وَمَلٰٓئِكَتِهٖ',
        meanTr: 'Ben Allah’a ve meleklerine,',
        meanDe: 'Ich glaube an Allah, Seine Engel,',
      },
      {
        id: 'am-2',
        okunusTr: 've kütübihî ve rusülihî',
        okunusDe: 'we kutubihî we rusulihî',
        ar: 'وَكُتُبِهٖ وَرُسُلِهٖ',
        meanTr: 'kitaplarına ve peygamberlerine,',
        meanDe: 'Seine Offenbarungsbücher, Seine Gesandten,',
      },
      {
        id: 'am-3',
        okunusTr: 've’l-yevmi’l-âhiri ve bi’l-kaderi',
        okunusDe: 'we l-yewmi l-âchiri we bi l-qaderi',
        ar: 'وَالْيَوْمِ الْاٰخِرِ وَبِالْقَدَرِ',
        meanTr: 'ahiret gününe ve kadere,',
        meanDe: 'an den Jüngsten Tag, an die Vorherbestimmung,',
      },
      {
        id: 'am-4',
        okunusTr: 'hayrihî ve şerrihî minellâhi te‘âlâ',
        okunusDe: 'chayrihî we scherrihî minellâhi te‘âlâ',
        ar: 'خَيْرِهٖ وَشَرِّهٖ مِنَ اللّٰهِ تَعَالٰى',
        meanTr: 'hayır ve şerrin Allah’tan olduğuna,',
        meanDe: 'dass das Gute wie das Böse von Allah, dem Erhabenen kommt,',
      },
      {
        id: 'am-5',
        okunusTr: 've’l-ba‘sü ba‘de’l-mevti hakkun.',
        okunusDe: 'we l-ba‘su ba‘de l-mewti haqqun.',
        ar: 'وَالْبَعْثُ بَعْدَ الْمَوْتِ حَقٌّ',
        meanTr: 'ölümden sonra dirilmenin gerçek olduğuna iman ettim.',
        meanDe: 'und dass die Auferweckung nach dem Tod wahr ist.',
      },
      {
        id: 'am-6',
        okunusTr: 'Eşhedü en lâ ilâhe illallâh ve eşhedü enne Muhammeden abdühû ve rasûlüh.',
        okunusDe: 'Eschhedu en lâ ilâhe illallâh we eschhedu enne Muhammeden abduhû we rasûluh.',
        ar: 'اَشْهَدُ اَنْ لَآ اِلٰهَ اِلَّا اللّٰهُ ❁ وَاَشْهَدُ اَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
        meanTr: 'Ben şehadet ederim ki, Allah’tan başka ilah yoktur ve Muhammed O’nun kulu ve elçisidir.',
        meanDe: 'Ich bezeuge, dass es keine Gottheit gibt außer Allah. Und ich bezeuge, dass Muhammed Sein Diener und Gesandter ist.',
      },
    ],
    fullMeaningTr:
      'Ben Allah’a, meleklerine, kitaplarına, peygamberlerine, ahiret gününe, kadere yani hayır ve şerrin Allah’tan olduğuna, ölümden sonra dirilmenin gerçek olduğuna iman ettim. Ben şehadet ederim ki, Allah’tan başka ilah yoktur ve Muhammed O’nun kulu ve elçisidir.',
    fullMeaningDe:
      'Ich glaube an Allah, Seine Engel, Seine Offenbarungsbücher, Seine Gesandten, an den Jüngsten Tag, an die Vorherbestimmung, und daran, dass das Gute wie das Böse, von Allah, dem Erhabenen kommt, und dass die Auferweckung nach dem Tod wahr ist. Ich bezeuge, dass es keine Gottheit gibt außer Allah. Und ich bezeuge, dass Muhammed Sein Diener und Gesandter ist.',
    pillars: [
      { id: 'p-1', tr: '1. Allah', de: '1. Allah', cardIdx: 0 },
      { id: 'p-2', tr: '2. Melekler', de: '2. Engel', cardIdx: 0 },
      { id: 'p-3', tr: '3. Kitaplar', de: '3. Bücher', cardIdx: 1 },
      { id: 'p-4', tr: '4. Peygamberler', de: '4. Gesandte', cardIdx: 1 },
      { id: 'p-5', tr: '5. Ahiret Günü', de: '5. Jüngster Tag', cardIdx: 2 },
      { id: 'p-6', tr: '6. Kader', de: '6. Vorherbestimmung', cardIdx: 3 },
      { id: 'p-7', tr: 'Şehâdet', de: 'Schahâda', cardIdx: 5 },
    ],
  },
];
