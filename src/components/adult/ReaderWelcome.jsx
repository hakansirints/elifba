import React from 'react';
import GardenHub from './GardenHub';

export default function ReaderWelcome({
  lang = 'tr',
  currentPage = 6,
  totalPages = 69,
  completedCount = 0,
  completedIds = [],
  theme = 'aqua',
  speed = 1,
  onChoose,
  onJumpPage,
  onLaunchGame,
  onThemeChange,
  onLangChange,
}) {
  return (
    <GardenHub
      lang={lang}
      currentPage={currentPage}
      totalPages={totalPages}
      completedCount={completedCount}
      completedIds={completedIds}
      theme={theme}
      speed={speed}
      isWelcome
      onChoose={onChoose}
      onJumpPage={page => {
        onChoose?.(true);
        onJumpPage?.(page);
      }}
      onLaunchGame={(page, gameId) => {
        onChoose?.(true);
        onLaunchGame?.(page, gameId);
      }}
      onThemeChange={onThemeChange}
      onLangChange={onLangChange}
    />
  );
}
