import React from 'react';

const scoreColor = (score) => {
  if (score >= 8) return { color: '#10b981', bg: 'rgba(16,185,129,0.1)', label: 'Excellent' };
  if (score >= 6) return { color: '#6272fa', bg: 'rgba(98,114,250,0.1)', label: 'Good' };
  if (score >= 4) return { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', label: 'Average' };
  return { color: '#f43f5e', bg: 'rgba(244,63,94,0.1)', label: 'Needs Work' };
};

export function ScoreBadge({ score, size = 'md' }) {
  const { color, bg, label } = scoreColor(score);
  const sizes = { sm: 'text-xs px-2 py-0.5', md: 'text-sm px-3 py-1', lg: 'text-base px-4 py-1.5' };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold ${sizes[size]}`}
      style={{ color, background: bg }}
    >
      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: color }} />
      {score}/10 · {label}
    </span>
  );
}

export function ScoreRing({ score, size = 80 }) {
  const { color } = scoreColor(score);
  const radius = (size - 10) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (circumference * score) / 10;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--surface-3)" strokeWidth="6" />
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke={color} strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-lg font-bold" style={{ color }}>{score}</span>
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>/10</span>
      </div>
    </div>
  );
}
