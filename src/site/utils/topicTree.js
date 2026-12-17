export const normalizeSearch = text => text.toLowerCase().normalize('NFD')
  .replace(/\p{M}|['’]/gu, '').replaceAll('ı', 'i').trim();

export function nextChild(topic, progress) {
  const available = topic.subtopics?.filter(child =>
    child.active && child.route && progress.lessons[child.route]?.status !== 'done') || [];
  const recent = available.filter(child => progress.lessons[child.route]?.status === 'prog')
    .sort((a, b) => progress.lessons[b.route].updatedAt - progress.lessons[a.route].updatedAt);
  return recent[0] || available[0];
}

// Menu entries are a projection of the curriculum. Every step stays in the lesson sequence.
const visibleStarts = {
  14: ['/ders/kuran-harfleri', '/ders/kuran-harfleri/kurallar', '/ders/kuran-harfleri/karisik', '/ders/harf-bicimleri'],
  18: ['/ders/ustun', '/ders/esre', '/ders/otre'],
  24: ['/ders/med/elif', '/ders/med/ye', '/ders/med/vav'],
  32: ['/ders/tenvin/ustun', '/ders/tenvin/esre', '/ders/tenvin/otre'],
};

const menuNames = {
  '/ders/kuran-harfleri': ['Alfabe', 'Alphabet'],
  '/ders/kuran-harfleri/kurallar': ['Harf Kuralları', 'Buchstabenregeln'],
  '/ders/med/elif': ['Elif', 'Alif'],
  '/ders/med/ye': ['Yâ', 'Ya'],
  '/ders/med/vav': ['Vav', 'Waw'],
};

export function topicMenu(topic, progress, matches) {
  const steps = topic.subtopics?.length ? topic.subtopics : [topic];
  const starts = visibleStarts[topic.page];
  const groups = [];
  for (const step of steps) {
    if (!groups.length || starts?.includes(step.route)) {
      const [nameTr, nameDe] = menuNames[step.route] ??
        (starts ? [step.nameTr, step.nameDe] : [topic.nameTr, topic.nameDe]);
      groups.push({ ...step, nameTr, nameDe, subtopics: [] });
    }
    groups.at(-1).subtopics.push(step);
  }
  const statuses = progress?.lessons || {};
  const entries = groups.map(group => {
    const activeSteps = group.subtopics.filter(step => step.active && step.route);
    const done = activeSteps.filter(step => statuses[step.route]?.status === 'done').length;
    const status = done && done === activeSteps.length ? 'done'
      : activeSteps.some(step => ['done', 'prog'].includes(statuses[step.route]?.status)) ? 'prog' : 'idle';
    const route = nextChild(group, { lessons: statuses })?.route || group.route;
    return { ...group, status, resumeRoute: route };
  });
  const next = nextChild({ subtopics: steps }, { lessons: statuses });
  const suggested = next && entries.find(entry => entry.resumeRoute === next.route);
  const done = entries.filter(entry => entry.status === 'done').length;
  const active = entries.filter(entry => entry.active).length;
  const status = done && done === active ? 'done' : entries.some(entry => entry.status !== 'idle') ? 'prog' : 'idle';
  return {
    entries, suggested, done, status, total: active, pct: active ? Math.round(done / active * 100) : 0,
    visible: matches ? entries.filter(entry => entry.subtopics.some(step => matches.some(match => match.route === step.route))) : entries,
  };
}

// Keep original topic totals even when just one lesson matches the search.
export function searchSections(sections, query) {
  const term = normalizeSearch(query);
  if (!term) return [];
  const matches = text => normalizeSearch(text).includes(term);
  return sections.flatMap(section => {
    const wholeSection = matches(section.titleTr + ' ' + section.titleDe);
    const topics = section.topics.flatMap(topic => {
      if (!topic.active) return [];
      const active = (topic.subtopics?.length ? topic.subtopics : [topic])
        .filter(l => l.active && l.route);
      const direct = active.filter(l => matches(l.nameTr + ' ' + l.nameDe));
      const exactTopic = [topic.nameTr, topic.nameDe].some(name => normalizeSearch(name) === term);
      const lessons = !exactTopic && (direct.length || !(wholeSection || matches(topic.nameTr + ' ' + topic.nameDe)))
        ? direct : active;
      return lessons.length ? [{ topic, lessons }] : [];
    });
    return topics.length ? [{ section, topics }] : [];
  });
}
