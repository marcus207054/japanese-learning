import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { speakJapanese } from '../utils/speech';
import { useApp } from '../context/AppContext';

interface AudioButtonProps {
  text: string;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}

export const AudioButton: React.FC<AudioButtonProps> = ({
  text,
  size = 'md',
  label,
  className = '',
}) => {
  const { progress } = useApp();
  const [speaking, setSpeaking] = useState(false);

  const handlePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSpeaking(true);
    speakJapanese(text, progress.preferences.speechRate, () => {
      setSpeaking(false);
    });
  };

  const sizeClass =
    size === 'sm'
      ? 'p-1.5 text-xs gap-1'
      : size === 'lg'
      ? 'px-4 py-2.5 text-sm gap-2'
      : 'px-2.5 py-1.5 text-xs gap-1.5';

  const iconSize = size === 'sm' ? 14 : size === 'lg' ? 18 : 16;

  return (
    <button
      type="button"
      onClick={handlePlay}
      title={`Listen (${progress.preferences.speechRate}x)`}
      className={`inline-flex items-center justify-center rounded-xl border border-washi-200 dark:border-ink-700 bg-washi-50 dark:bg-ink-900 hover:border-vermilion-500 hover:text-vermilion-500 transition-colors ${sizeClass} ${
        speaking ? 'ring-2 ring-vermilion-500/40 text-vermilion-500' : 'text-ink-700 dark:text-washi-200'
      } ${className}`}
    >
      <Volume2 size={iconSize} className={speaking ? 'animate-pulse' : ''} />
      {label && <span className="font-medium">{label}</span>}
    </button>
  );
};
