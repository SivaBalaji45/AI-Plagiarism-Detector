require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const detectRoutes = require('./routes/detect');
const documentRoutes = require('./routes/documents');

const app = express();

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: 'http://localhost:5173' })); // Vite dev server
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/detect', detectRoutes);
app.use('/api/documents', documentRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'OK', message: 'Plagiarism Detector API running' }));

// ─── MongoDB Connection ───────────────────────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI || 'mongodb://localhost:27017/plagiarism_detector')
  .then(() => console.log('✅ MongoDB connected'))
  .catch((err) => console.warn('⚠ MongoDB not connected (running without DB):', err.message));

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
