/**
 * CorpusPage.jsx
 * Manage the reference document corpus.
 * Add new documents for comparison; view and delete existing ones.
 */

import { useState, useEffect } from 'react';
import { Plus, Trash2, BookOpen, AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import { getDocuments, addDocument, deleteDocument } from '../api';

const CATEGORIES = ['academic', 'article', 'book', 'website', 'student_submission', 'other'];

export default function CorpusPage() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [adding, setAdding]       = useState(false);
  const [showForm, setShowForm]   = useState(false);
  const [error, setError]         = useState('');
  const [form, setForm] = useState({ title: '', content: '', source: '', category: 'other' });

  const load = async () => {
    setLoading(true);
    try {
      const data = await getDocuments();
      setDocuments(data.documents || []);
    } catch {
      setError('Could not load documents. Is MongoDB running?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async () => {
    if (!form.title.trim() || !form.content.trim()) {
      setError('Title and content are required.'); return;
    }
    setAdding(true); setError('');
    try {
      await addDocument(form);
      setForm({ title: '', content: '', source: '', category: 'other' });
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add document.');
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this document from the corpus?')) return;
    try {
      await deleteDocument(id);
      setDocuments((prev) => prev.filter((d) => d._id !== id));
    } catch {
      setError('Failed to delete document.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1">Reference Corpus</h1>
          <p className="text-gray-400 text-sm">
            Documents the detector compares submissions against.
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="btn-secondary">
            <RefreshCw className="w-4 h-4" />
          </button>
          <button onClick={() => setShowForm(!showForm)} className="btn-primary">
            <Plus className="w-4 h-4" />
            Add Document
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-lg px-4 py-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Add form */}
      {showForm && (
        <div className="card p-6 space-y-4 border-emerald-500/30">
          <h3 className="font-semibold text-emerald-400">New Reference Document</h3>
          <input
            type="text"
            placeholder="Title *"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Source (e.g. Wikipedia, Journal Name)"
            value={form.source}
            onChange={(e) => setForm({ ...form, source: e.target.value })}
            className="input-field"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="input-field"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1).replace('_', ' ')}</option>
            ))}
          </select>
          <textarea
            rows={6}
            placeholder="Document content *"
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            className="input-field font-mono text-sm resize-y"
          />
          <div className="flex gap-3">
            <button onClick={handleAdd} disabled={adding} className="btn-primary">
              {adding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              {adding ? 'Adding…' : 'Add to Corpus'}
            </button>
            <button onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
          </div>
        </div>
      )}

      {/* Document list */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
        </div>
      ) : documents.length === 0 ? (
        <div className="card p-12 flex flex-col items-center gap-3 text-gray-500">
          <BookOpen className="w-10 h-10 opacity-30" />
          <p className="font-medium">No reference documents yet.</p>
          <p className="text-sm">
            MongoDB may not be connected — the detector uses a built-in sample corpus as fallback.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-gray-500 font-mono">{documents.length} document{documents.length !== 1 ? 's' : ''} in corpus</p>
          {documents.map((doc) => (
            <div key={doc._id} className="card p-4 flex items-start justify-between gap-4 hover:border-gray-700 transition-colors">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className="p-2 bg-gray-800 rounded-lg mt-0.5">
                  <BookOpen className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-gray-200 truncate">{doc.title}</p>
                  <div className="flex items-center gap-3 mt-1 flex-wrap">
                    {doc.source && <span className="text-xs text-gray-500">{doc.source}</span>}
                    <span className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded-full capitalize">
                      {doc.category}
                    </span>
                    {doc.wordCount && (
                      <span className="text-xs text-gray-600 font-mono">{doc.wordCount} words</span>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={() => handleDelete(doc._id)}
                className="text-gray-600 hover:text-red-400 transition-colors p-1.5 rounded-lg hover:bg-red-400/10 shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
