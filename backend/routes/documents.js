/**
 * routes/documents.js
 * CRUD operations for the reference document corpus.
 *
 * GET    /api/documents        → List all documents
 * POST   /api/documents        → Add a new reference document
 * DELETE /api/documents/:id    → Remove a document
 */

const express = require('express');
const router = express.Router();
const Document = require('../models/Document');

// GET all documents
router.get('/', async (req, res) => {
  try {
    const docs = await Document.find({}).select('-content').sort({ createdAt: -1 });
    res.json({ success: true, count: docs.length, documents: docs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST add new reference document
router.post('/', async (req, res) => {
  try {
    const { title, content, source, category } = req.body;
    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content are required.' });
    }
    const doc = new Document({ title, content, source, category });
    await doc.save();
    res.status(201).json({ success: true, document: doc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE a document
router.delete('/:id', async (req, res) => {
  try {
    await Document.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Document removed from corpus.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
