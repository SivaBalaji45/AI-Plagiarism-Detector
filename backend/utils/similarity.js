/**
 * similarity.js
 * Core similarity algorithms:
 *  1. TF-IDF Cosine Similarity
 *  2. Jaccard Similarity (set-based)
 *  3. N-gram Fingerprint Matching (Winnowing algorithm)
 *  4. Longest Common Substring detection
 */

const { processText, buildTermFrequency, generateNGrams } = require('./textProcessor');

// ─── 1. TF-IDF Cosine Similarity ──────────────────────────────────────────────

/**
 * Compute Inverse Document Frequency across a corpus.
 * @param {Object[]} termFreqs - Array of TF maps
 * @returns {Object} IDF map
 */
function computeIDF(termFreqs) {
  const docCount = termFreqs.length;
  const idf = {};
  const allTerms = new Set(termFreqs.flatMap((tf) => Object.keys(tf)));

  allTerms.forEach((term) => {
    const docsWithTerm = termFreqs.filter((tf) => tf[term] > 0).length;
    idf[term] = Math.log((docCount + 1) / (docsWithTerm + 1)) + 1; // smoothed
  });
  return idf;
}

/**
 * Build a TF-IDF vector for a single document.
 * @param {Object} tf - Term frequency map
 * @param {Object} idf - IDF map
 * @param {number} totalTokens - Total tokens in the document
 * @returns {Object} TF-IDF vector
 */
function buildTFIDFVector(tf, idf, totalTokens) {
  const vector = {};
  Object.entries(tf).forEach(([term, count]) => {
    const normalizedTF = count / totalTokens;
    vector[term] = normalizedTF * (idf[term] || 1);
  });
  return vector;
}

/**
 * Cosine similarity between two TF-IDF vectors.
 * @param {Object} vecA
 * @param {Object} vecB
 * @returns {number} Similarity score [0, 1]
 */
function cosineSimilarity(vecA, vecB) {
  const allTerms = new Set([...Object.keys(vecA), ...Object.keys(vecB)]);
  let dotProduct = 0;
  let magA = 0;
  let magB = 0;

  allTerms.forEach((term) => {
    const a = vecA[term] || 0;
    const b = vecB[term] || 0;
    dotProduct += a * b;
    magA += a * a;
    magB += b * b;
  });

  if (magA === 0 || magB === 0) return 0;
  return dotProduct / (Math.sqrt(magA) * Math.sqrt(magB));
}

// ─── 2. Jaccard Similarity ────────────────────────────────────────────────────

/**
 * Jaccard similarity between two token sets.
 * J(A,B) = |A ∩ B| / |A ∪ B|
 * @param {string[]} tokensA
 * @param {string[]} tokensB
 * @returns {number} [0, 1]
 */
function jaccardSimilarity(tokensA, tokensB) {
  const setA = new Set(tokensA);
  const setB = new Set(tokensB);
  const intersection = new Set([...setA].filter((t) => setB.has(t)));
  const union = new Set([...setA, ...setB]);
  return union.size === 0 ? 0 : intersection.size / union.size;
}

// ─── 3. N-gram Fingerprint Matching (Winnowing) ───────────────────────────────

/**
 * Simple polynomial rolling hash for n-gram strings.
 * @param {string} str
 * @returns {number}
 */
function rollingHash(str) {
  const BASE = 31;
  const MOD = 1e9 + 7;
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * BASE + str.charCodeAt(i)) % MOD;
  }
  return hash;
}

/**
 * Winnowing: select minimum hash in each window to build a document fingerprint.
 * @param {string[]} ngrams
 * @param {number} windowSize
 * @returns {Set<number>} Selected fingerprints
 */
function winnowing(ngrams, windowSize = 5) {
  if (ngrams.length === 0) return new Set();
  const hashes = ngrams.map(rollingHash);
  const fingerprints = new Set();

  for (let i = 0; i <= hashes.length - windowSize; i++) {
    const window = hashes.slice(i, i + windowSize);
    fingerprints.add(Math.min(...window));
  }
  // If fewer hashes than window size, just add them all
  if (hashes.length < windowSize) hashes.forEach((h) => fingerprints.add(h));
  return fingerprints;
}

/**
 * Fingerprint similarity between two documents.
 * @param {Set<number>} fpA
 * @param {Set<number>} fpB
 * @returns {number} [0, 1]
 */
function fingerprintSimilarity(fpA, fpB) {
  if (fpA.size === 0 || fpB.size === 0) return 0;
  const intersection = new Set([...fpA].filter((h) => fpB.has(h)));
  return (2 * intersection.size) / (fpA.size + fpB.size); // Dice coefficient
}

// ─── 4. Longest Common Substring ─────────────────────────────────────────────

/**
 * Find longest common substring between two token arrays.
 * Uses dynamic programming.
 * @param {string[]} a
 * @param {string[]} b
 * @returns {{ length: number, ratio: number }}
 */
function longestCommonSubstring(a, b) {
  if (!a.length || !b.length) return { length: 0, ratio: 0 };

  let maxLen = 0;
  const dp = Array(a.length + 1).fill(null).map(() => Array(b.length + 1).fill(0));

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
        maxLen = Math.max(maxLen, dp[i][j]);
      }
    }
  }

  const ratio = maxLen / Math.min(a.length, b.length);
  return { length: maxLen, ratio };
}

// ─── Master Comparison Function ───────────────────────────────────────────────

/**
 * Compare two texts using all algorithms and return a combined score.
 * @param {string} textA - Source text (submitted)
 * @param {string} textB - Reference text (from database/corpus)
 * @returns {Object} Detailed similarity report
 */
function compareTexts(textA, textB) {
  const tokensA = processText(textA);
  const tokensB = processText(textB);

  if (tokensA.length === 0 || tokensB.length === 0) {
    return { overallScore: 0, details: {}, flaggedPhrases: [] };
  }

  // TF-IDF Cosine
  const tfA = buildTermFrequency(tokensA);
  const tfB = buildTermFrequency(tokensB);
  const idf = computeIDF([tfA, tfB]);
  const vecA = buildTFIDFVector(tfA, idf, tokensA.length);
  const vecB = buildTFIDFVector(tfB, idf, tokensB.length);
  const cosineScore = cosineSimilarity(vecA, vecB);

  // Jaccard
  const jaccardScore = jaccardSimilarity(tokensA, tokensB);

  // N-gram Fingerprinting (trigrams + window size 4)
  const ngramsA = generateNGrams(tokensA, 3);
  const ngramsB = generateNGrams(tokensB, 3);
  const fpA = winnowing(ngramsA, 4);
  const fpB = winnowing(ngramsB, 4);
  const fingerprintScore = fingerprintSimilarity(fpA, fpB);

  // Longest Common Substring
  const { ratio: lcsRatio } = longestCommonSubstring(tokensA, tokensB);

  // Weighted combined score
  // Fingerprinting is most accurate for plagiarism; cosine for semantic similarity
  const overallScore =
    cosineScore * 0.30 +
    jaccardScore * 0.20 +
    fingerprintScore * 0.35 +
    lcsRatio * 0.15;

  return {
    overallScore: Math.min(overallScore, 1.0),
    details: {
      cosine: parseFloat(cosineScore.toFixed(4)),
      jaccard: parseFloat(jaccardScore.toFixed(4)),
      fingerprint: parseFloat(fingerprintScore.toFixed(4)),
      lcs: parseFloat(lcsRatio.toFixed(4)),
    },
  };
}

module.exports = {
  compareTexts,
  cosineSimilarity,
  jaccardSimilarity,
  fingerprintSimilarity,
  longestCommonSubstring,
  computeIDF,
  buildTFIDFVector,
};
