export const normalizeSearch = text => text.toLowerCase().normalize('NFD')
  .replace(/\p{M}|['’]/gu, '').replaceAll('ı', 'i').trim();

export function nextChild(topic, progress) {
  const available = topic.subtopics?.filter(child =>
    child.active && child.route && progress.lessons[child.route]?.status !== 'done') || [];
  const recent = available.filter(child => progress.lessons[child.route]?.status === 'prog')
    .sort((a, b) => progress.lessons[b.route].updatedAt - progress.lessons[a.route].updatedAt);
  return recent[0] || available[0];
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
      const lessons = direct.length || !(wholeSection || matches(topic.nameTr + ' ' + topic.nameDe))
        ? direct : active;
      return lessons.length ? [{ topic, lessons }] : [];
    });
    return topics.length ? [{ section, topics }] : [];
  });
}
