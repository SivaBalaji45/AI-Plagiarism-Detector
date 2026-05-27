/**
 * SegmentCard.jsx
 * Renders a single flagged segment with severity indicator and similarity bar.
 */

import { AlertTriangle, AlertCircle, Info } from 'lucide-react';

const SEVERITY_CONFIG = {
  high:   { color: '#ef4444', bg: 'border-red-500/30 bg-red-500/5',   Icon: AlertTriangle, label: 'High' },
  medium: { color: '#fb923c', bg: 'border-orange-500/30 bg-orange-500/5', Icon: AlertCircle,  label: 'Medium' },
  low:    { color: '#facc15', bg: 'border-yellow-500/30 bg-yellow-500/5', Icon: Info,         label: 'Low' },
};

export default function SegmentCard({ segment, index }) {
  const cfg = SEVERITY_CONFIG[segment.severity] || SEVERITY_CONFIG.low;
  const { color, bg, Icon, label } = cfg;

  return (
    <div
      className={`border rounded-lg p-4 ${bg}`}
      style={{ animationDelay: `${index * 80}ms` }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4" style={{ color }} />
          <span className="text-xs font-semibold uppercase tracking-wide" style={{ color }}>
            {label} Severity
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-500 font-mono">
            Source: {segment.source}
          </span>
          <span
            className="text-sm font-bold font-mono"
            style={{ color }}
          >
            {segment.similarity}% match
          </span>
        </div>
      </div>

      {/* Flagged text */}
      <blockquote className="bg-gray-950/60 rounded-md px-3 py-2 mb-3 text-sm text-gray-400 font-mono italic border-l-2" style={{ borderLeftColor: color }}>
        "{segment.text}"
      </blockquote>

      {/* Similarity bar */}
      <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-1000"
          style={{
            width: `${segment.similarity}%`,
            backgroundColor: color,
            transitionDelay: `${index * 100 + 300}ms`,
          }}
        />
      </div>
    </div>
  );
}
