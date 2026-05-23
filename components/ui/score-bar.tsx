interface ScoreBarProps {
  score: number;
  max?: number;
}

export function ScoreBar({ score, max = 10 }: ScoreBarProps) {
  const pct = (score / max) * 100;
  const color = score >= 8 ? "#DC2626" : score >= 6 ? "#D97706" : score >= 4 ? "#CA8A04" : "#059669";

  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1.5 bg-bg-overlay rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      <span className="text-xs font-mono text-text-secondary">{score.toFixed(1)}</span>
    </div>
  );
}
