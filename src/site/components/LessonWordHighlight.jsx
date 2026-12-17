import React from 'react';

export function highlightArabicClusters(word, matches) {
  return word.match(/\P{M}\p{M}*|\p{M}+/gu)?.map((cluster, index) =>
    matches(cluster, index) ? <span className="lesson-word-highlight" key={index}>{cluster}</span> : cluster
  ) ?? word;
}
