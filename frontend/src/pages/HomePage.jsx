/**
 * HomePage.jsx
 * Main plagiarism detection page.
 * Supports plain-text input and file upload (.txt / .pdf).
 */

import { useState, useRef } from 'react';
import { Upload, FileText, Scan, X, RotateCcw, AlertCircle } from 'lucide-react';
import { detectText, detectFile } from '../api';
import ReportView from '../components/ReportView';

const PLACEHOLDER = `Paste your essay, research paper, or any text here…

Example: "Machine learning is a subset of artificial intelligence that provides systems the ability to automatically learn and improve from experience without being explicitly programmed."`;

export default function HomePage() {
  const [mode, setMode]         = useState('text');   // 'text' | 'file'
  const [text, setText]         = useState('');
  const [file, setFile]         = useState(null);
  const [loading, setLoading]   = useState(false);
  const [report, setReport]     = useState(null);
  const [filename, setFilename] = useState('');
  const [error, setError]       = useState('');
  const fileRef = useRef(null);

  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

  const reset = () => {
    setReport(null);
    setError('');
    setText('');
    setFile(null);
    setFilename('');
  };

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (f) { setFile(f); setFilename(f.name); setError(''); }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f) { setFile(f); setFilename(f.name); setError(''); }
  };

  const handleAnalyze = async () => {
    setError('');
    setReport(null);
    setLoading(true);
    try {
      let result;
      if (mode === 'text') {
        if (wordCount < 10) { setError('Please enter at least 10 words.'); setLoading(false); return; }
        result = await detectText(text);
      } else {
        if (!file) { setError('Please select a file.'); setLoading(false); return; }
        result = await detectFile(file);
      }
      if (result.report) setReport(result.report);
      else setError(result.error || 'Analysis failed.');
    } catch (err) {
      setError(err.response?.data?.error || 'Server error. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* ── Page header ── */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">
          AI Plagiarism Detector
        </h1>
        <p className="text-gray-400 text-sm">
          Uses TF-IDF, Cosine Similarity, N-gram Fingerprinting &amp; Jaccard Index
          to detect copied or paraphrased content.
        </p>
      </div>

      {/* ── Input card ── */}
      {!report && (
        <div className="card p-6 space-y-5">
          {/* Mode tabs */}
          <div className="flex gap-1 bg-gray-800 p-1 rounded-lg w-fit">
            {[['text','Text Input'], ['file','File Upload']].map(([m, label]) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                  mode === m ? 'bg-emerald-500 text-gray-950' : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {mode === 'text' ? (
            /* ── Text input ── */
            <div>
              <div className="relative">
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={PLACEHOLDER}
                  rows={10}
                  className="input-field font-mono text-sm resize-y"
                  disabled={loading}
                />
                {text && (
                  <button
                    onClick={() => setText('')}
                    className="absolute top-3 right-3 text-gray-600 hover:text-gray-400 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="flex justify-between mt-2">
                <span className="text-xs text-gray-500 font-mono">
                  {text.length} characters · {wordCount} words
                </span>
                {wordCount < 10 && text.length > 0 && (
                  <span className="text-xs text-orange-400">Minimum 10 words required</span>
                )}
              </div>
            </div>
          ) : (
            /* ── File drop zone ── */
            <div
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              onClick={() => fileRef.current?.click()}
              className="border-2 border-dashed border-gray-700 hover:border-emerald-500/50 rounded-xl p-10
                         flex flex-col items-center gap-3 cursor-pointer transition-colors group"
            >
              <Upload className="w-8 h-8 text-gray-600 group-hover:text-emerald-400 transition-colors" />
              {file ? (
                <>
                  <p className="font-medium text-emerald-400 flex items-center gap-2">
                    <FileText className="w-4 h-4" /> {filename}
                  </p>
                  <p className="text-xs text-gray-500">Click to change file</p>
                </>
              ) : (
                <>
                  <p className="text-gray-400 font-medium">Drop your file here or click to browse</p>
                  <p className="text-xs text-gray-600">Supports .txt and .pdf (max 5 MB)</p>
                </>
              )}
              <input ref={fileRef} type="file" accept=".txt,.pdf" onChange={handleFileChange} className="hidden" />
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-lg px-4 py-3">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          {/* Analyze button */}
          <button
            onClick={handleAnalyze}
            disabled={loading || (mode === 'text' ? wordCount < 10 : !file)}
            className="btn-primary w-full justify-center"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-gray-950/30 border-t-gray-950 rounded-full animate-spin" />
                Analyzing…
              </>
            ) : (
              <>
                <Scan className="w-4 h-4" />
                Analyze for Plagiarism
              </>
            )}
          </button>
        </div>
      )}

      {/* ── Report ── */}
      {report && (
        <>
          <button onClick={reset} className="btn-secondary mb-4">
            <RotateCcw className="w-4 h-4" />
            Analyze Another Text
          </button>
          <ReportView report={report} filename={filename} />
        </>
      )}
    </div>
  );
}
