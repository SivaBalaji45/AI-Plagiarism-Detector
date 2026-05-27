/**
 * ScoreGauge.jsx
 * Animated circular gauge showing the plagiarism score (0–100).
 */

export default function ScoreGauge({ score, verdict, color }) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const getColor = () => {
    if (score <= 15) return '#4ade80'; // green
    if (score <= 30) return '#a3e635'; // lime
    if (score <= 50) return '#fb923c'; // orange
    if (score <= 70) return '#f87171'; // red-light
    return '#ef4444';                  // red
  };

  const strokeColor = getColor();

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative w-36 h-36">
        <svg
          className="w-full h-full -rotate-90"
          viewBox="0 0 120 120"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Background ring */}
          <circle
            cx="60" cy="60" r={radius}
            fill="none"
            stroke="#1f2937"
            strokeWidth="10"
          />
          {/* Score arc */}
          <circle
            cx="60" cy="60" r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)' }}
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="text-4xl font-bold tabular-nums leading-none"
            style={{ color: strokeColor }}
          >
            {score}
          </span>
          <span className="text-gray-500 text-xs font-mono mt-0.5">/ 100</span>
        </div>
      </div>

      {/* Verdict badge */}
      <div
        className="px-4 py-1.5 rounded-full text-sm font-semibold border"
        style={{
          color: strokeColor,
          borderColor: strokeColor + '40',
          backgroundColor: strokeColor + '15',
        }}
      >
        {verdict}
      </div>
    </div>
  );
}
