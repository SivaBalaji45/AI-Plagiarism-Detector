/**
 * reportGenerator.js
 * Generates a detailed plagiarism report:
 * - Overall plagiarism score (0–100)
 * - Matched segments with source references
 * - Originality breakdown by category
 * - Recommendations
 */

const { compareTexts } = require('./similarity');
const { splitIntoChunks } = require('./textProcessor');

/**
 * Map a similarity score to a human-readable severity.
 */
function getSeverity(score) {
  if (score >= 0.80) return 'high';
  if (score >= 0.50) return 'medium';
  return 'low';
}

/**
 * Map an overall score to a verdict label.
 */
function getVerdict(score) {
  if (score <= 15) return { label: 'Highly Original', color: '#4ade80' };
  if (score <= 30) return { label: 'Mostly Original', color: '#a3e635' };
  if (score <= 50) return { label: 'Moderate Similarity', color: '#fb923c' };
  if (score <= 70) return { label: 'High Similarity', color: '#f87171' };
  return { label: 'Likely Plagiarized', color: '#ef4444' };
}

/**
 * Build the full plagiarism report.
 * @param {string} submittedText - The text being checked
 * @param {Object[]} referenceDocuments - Array of { title, content, source }
 * @returns {Object} Full report
 */
function generateReport(submittedText, referenceDocuments) {
  if (!submittedText || submittedText.trim().length < 20) {
    return { error: 'Text too short to analyze. Please provide at least 20 words.' };
  }

  const chunks = splitIntoChunks(submittedText, 40);
  const matchedSegments = [];
  let highestDocScore = 0;
  const docScores = [];

  // ── Compare against each reference document ──────────────────────────────
  for (const refDoc of referenceDocuments) {
    const { overallScore, details } = compareTexts(submittedText, refDoc.content);
    const scorePercent = Math.round(overallScore * 100);
    if (scorePercent > highestDocScore) highestDocScore = scorePercent;

    docScores.push({
      title: refDoc.title,
      source: refDoc.source || 'Internal Database',
      score: scorePercent,
      details,
    });

    // Segment-level matching
    if (overallScore > 0.15) {
      for (const chunk of chunks) {
        if (chunk.split(' ').length < 5) continue;
        const { overallScore: chunkScore } = compareTexts(chunk, refDoc.content);
        if (chunkScore > 0.35) {
          matchedSegments.push({
            text: chunk.length > 200 ? chunk.substring(0, 200) + '...' : chunk,
            source: refDoc.title,
            similarity: Math.round(chunkScore * 100),
            severity: getSeverity(chunkScore),
            matchedIn: refDoc.source || 'Internal Database',
          });
        }
      }
    }
  }

  // Deduplicate overlapping segments (keep highest-similarity per unique text)
  const uniqueSegments = [];
  const seen = new Set();
  for (const seg of matchedSegments.sort((a, b) => b.similarity - a.similarity)) {
    const key = seg.text.substring(0, 60);
    if (!seen.has(key)) {
      seen.add(key);
      uniqueSegments.push(seg);
    }
  }

  // ── Compute aggregate plagiarism score ────────────────────────────────────
  let plagiarismScore = 0;
  if (docScores.length > 0) {
    // Weight: highest match counts more than average
    const avgScore = docScores.reduce((s, d) => s + d.score, 0) / docScores.length;
    plagiarismScore = Math.round(highestDocScore * 0.65 + avgScore * 0.35);
  }

  // ── Category breakdown ────────────────────────────────────────────────────
  const breakdown = [
    {
      category: 'Direct Copy',
      score: uniqueSegments.filter((s) => s.severity === 'high').length > 0
        ? Math.min(plagiarismScore + 10, 100)
        : Math.max(plagiarismScore - 20, 0),
      color: '#ef4444',
    },
    {
      category: 'Paraphrasing',
      score: uniqueSegments.filter((s) => s.severity === 'medium').length > 0
        ? Math.round(plagiarismScore * 0.7)
        : Math.max(plagiarismScore - 30, 0),
      color: '#fb923c',
    },
    {
      category: 'Structural Match',
      score: Math.round(plagiarismScore * 0.5),
      color: '#facc15',
    },
    {
      category: 'Originality Index',
      score: Math.max(100 - plagiarismScore, 0),
      color: '#4ade80',
    },
  ];

  // ── Recommendations ───────────────────────────────────────────────────────
  const recommendations = [];
  if (plagiarismScore > 60) {
    recommendations.push({ icon: '✏️', text: 'Rewrite flagged sections entirely in your own words.' });
    recommendations.push({ icon: '📚', text: 'Use proper citations (APA/MLA/Chicago) for all referenced material.' });
  }
  if (plagiarismScore > 30) {
    recommendations.push({ icon: '🔄', text: 'Paraphrase borrowed ideas instead of copying sentence structure.' });
    recommendations.push({ icon: '🔗', text: 'Add in-text citations for all external sources.' });
  }
  recommendations.push({ icon: '💡', text: 'Run a grammar check after rewriting to ensure natural flow.' });
  recommendations.push({ icon: '📖', text: 'Add a reference section listing all consulted sources.' });

  const verdict = getVerdict(plagiarismScore);

  return {
    plagiarismScore,
    verdict: verdict.label,
    verdictColor: verdict.color,
    analyzedWords: submittedText.split(/\s+/).length,
    analyzedChunks: chunks.length,
    documentsChecked: referenceDocuments.length,
    matchedSegments: uniqueSegments.slice(0, 8),
    topMatches: docScores.sort((a, b) => b.score - a.score).slice(0, 5),
    breakdown,
    recommendations,
    summary: buildSummary(plagiarismScore, uniqueSegments.length, referenceDocuments.length),
  };
}

function buildSummary(score, segmentCount, docCount) {
  if (score <= 15)
    return `The text appears highly original with no significant matches found across ${docCount} reference documents.`;
  if (score <= 30)
    return `Minor similarities detected (${segmentCount} segment${segmentCount !== 1 ? 's' : ''}) across ${docCount} sources. The text is mostly original but some sections may need citation.`;
  if (score <= 55)
    return `Moderate plagiarism detected — ${segmentCount} segment${segmentCount !== 1 ? 's' : ''} match reference documents. Review and properly cite or rewrite flagged sections.`;
  return `High plagiarism detected across ${segmentCount} segment${segmentCount !== 1 ? 's' : ''} in ${docCount} sources. Significant rewriting and citation is required.`;
}

module.exports = { generateReport };
