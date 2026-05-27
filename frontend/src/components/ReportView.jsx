/**
 * ReportView.jsx
 * Full analysis report — score, metrics, segments, breakdown, recommendations.
 */

import ScoreGauge from './ScoreGauge';
import SegmentCard from './SegmentCard';
import { CheckCircle, AlertTriangle, FileText, Hash, BarChart2, Lightbulb } from 'lucide-react';

function MetricBar({ label, value, color }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-gray-400">{label}</span>
        <span className="font-mono font-medium" style={{ color }}>{value}%</span>
      </div>
      <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${value}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

function StatChip({ icon: Icon, label, value }) {
  return (
    <div className="card p-3 flex items-center gap-3">
      <div className="p-2 bg-gray-800 rounded-lg">
        <Icon className="w-4 h-4 text-emerald-400" />
      </div>
      <div>
        <p className="text-lg font-bold tabular-nums leading-none">{value}</p>
        <p className="text-xs text-gray-500 mt-0.5">{label}</p>
      </div>
    </div>
  );
}

export default function ReportView({ report, filename }) {
  if (!report) return null;

  const {
    plagiarismScore, verdict, summary, analyzedWords,
    documentsChecked, matchedSegments, topMatches,
    breakdown, recommendations,
  } = report;

  return (
    <div className="space-y-6 mt-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* ── Score + Summary ── */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row items-center gap-8">
          <ScoreGauge score={plagiarismScore} verdict={verdict} />
          <div className="flex-1 space-y-4">
            {filename && (
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <FileText className="w-4 h-4" />
                <span className="font-mono">{filename}</span>
              </div>
            )}
            <p className="text-gray-300 text-sm leading-relaxed border-l-2 border-emerald-500 pl-3">
              {summary}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <StatChip icon={Hash}      label="Words Analyzed"  value={analyzedWords} />
              <StatChip icon={FileText}  label="Docs Checked"    value={documentsChecked} />
              <StatChip icon={AlertTriangle} label="Segments Flagged" value={matchedSegments.length} />
            </div>
          </div>
        </div>
      </div>

      {/* ── Algorithm Breakdown ── */}
      <div className="card p-6">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <BarChart2 className="w-4 h-4 text-emerald-400" />
          Category Breakdown
        </h3>
        <div className="space-y-3">
          {breakdown.map((b) => (
            <MetricBar key={b.category} label={b.category} value={b.score} color={b.color} />
          ))}
        </div>
      </div>

      {/* ── Top Matching Documents ── */}
      {topMatches && topMatches.length > 0 && (
        <div className="card p-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-400" />
            Top Matching Sources
          </h3>
          <div className="space-y-2">
            {topMatches.map((doc, i) => (
              <div key={i} className="flex items-center gap-3 py-2 border-b border-gray-800 last:border-0">
                <span className="text-xs font-mono text-gray-500 w-5">{i + 1}.</span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-200">{doc.title}</p>
                  <p className="text-xs text-gray-500">{doc.source}</p>
                </div>
                <div className="text-right">
                  <span
                    className="text-sm font-bold font-mono"
                    style={{ color: doc.score > 60 ? '#ef4444' : doc.score > 30 ? '#fb923c' : '#4ade80' }}
                  >
                    {doc.score}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Flagged Segments ── */}
      {matchedSegments.length > 0 ? (
        <div className="card p-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-orange-400" />
            Flagged Segments ({matchedSegments.length})
          </h3>
          <div className="space-y-3">
            {matchedSegments.map((seg, i) => (
              <SegmentCard key={i} segment={seg} index={i} />
            ))}
          </div>
        </div>
      ) : (
        <div className="card p-6 flex items-center gap-3 text-emerald-400">
          <CheckCircle className="w-5 h-5" />
          <span className="font-medium">No significant matched segments found.</span>
        </div>
      )}

      {/* ── Recommendations ── */}
      <div className="card p-6">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Lightbulb className="w-4 h-4 text-emerald-400" />
          Recommendations
        </h3>
        <ul className="space-y-2">
          {recommendations.map((rec, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-gray-300 p-3 bg-gray-800/50 rounded-lg">
              <span className="text-base leading-none mt-0.5">{rec.icon}</span>
              <span>{rec.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
