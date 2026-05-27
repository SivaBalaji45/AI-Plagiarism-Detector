/**
 * textProcessor.js
 * Handles text normalization: tokenization, stop-word removal, stemming.
 * Uses the `natural` NLP library.
 */

const natural = require('natural');

const tokenizer = new natural.WordTokenizer();
const stemmer = natural.PorterStemmer;

// Common English stop words
const STOP_WORDS = new Set([
  'a','an','the','and','or','but','in','on','at','to','for','of','with',
  'by','from','is','was','are','were','be','been','being','have','has',
  'had','do','does','did','will','would','could','should','may','might',
  'this','that','these','those','it','its','i','you','he','she','we',
  'they','what','which','who','whom','when','where','why','how','all',
  'each','every','both','few','more','most','other','some','such','no',
  'not','only','same','so','than','too','very','just','as','if','about'
]);

/**
 * Normalize and tokenize a raw text string.
 * Steps: lowercase → tokenize → remove stop words → stem
 * @param {string} text - Raw input text
 * @returns {string[]} Array of processed tokens
 */
function processText(text) {
  if (!text || typeof text !== 'string') return [];

  // Normalize: lowercase and remove non-alphanumeric (keep spaces)
  const cleaned = text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ');

  // Tokenize
  const tokens = tokenizer.tokenize(cleaned);

  // Remove stop words and short tokens, then stem
  return tokens
    .filter((t) => t.length > 2 && !STOP_WORDS.has(t))
    .map((t) => stemmer.stem(t));
}

/**
 * Build a term-frequency map from a token array.
 * @param {string[]} tokens
 * @returns {Object} { term: frequency, ... }
 */
function buildTermFrequency(tokens) {
  const tf = {};
  tokens.forEach((token) => {
    tf[token] = (tf[token] || 0) + 1;
  });
  return tf;
}

/**
 * Generate character-level or word-level n-grams from text.
 * @param {string[]} tokens - Array of tokens
 * @param {number} n - N-gram size (default: 3)
 * @returns {string[]} Array of n-gram strings
 */
function generateNGrams(tokens, n = 3) {
  if (tokens.length < n) return tokens.length ? [tokens.join('_')] : [];
  const ngrams = [];
  for (let i = 0; i <= tokens.length - n; i++) {
    ngrams.push(tokens.slice(i, i + n).join('_'));
  }
  return ngrams;
}

/**
 * Split text into overlapping sentences/phrases for segment-level analysis.
 * @param {string} text
 * @param {number} wordsPerChunk - Approximate words per segment
 * @returns {string[]} Array of text chunks
 */
function splitIntoChunks(text, wordsPerChunk = 30) {
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  const chunks = [];
  let buffer = '';
  let wordCount = 0;

  for (const sentence of sentences) {
    const words = sentence.trim().split(/\s+/).length;
    buffer += ' ' + sentence.trim();
    wordCount += words;
    if (wordCount >= wordsPerChunk) {
      chunks.push(buffer.trim());
      buffer = '';
      wordCount = 0;
    }
  }
  if (buffer.trim()) chunks.push(buffer.trim());
  return chunks;
}

module.exports = { processText, buildTermFrequency, generateNGrams, splitIntoChunks };
