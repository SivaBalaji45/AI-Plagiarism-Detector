/**
 * routes/detect.js
 * POST /api/detect/text   → Analyze plain text
 * POST /api/detect/file   → Analyze uploaded .txt or .pdf file
 */

const express = require('express');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const router = express.Router();

const { generateReport } = require('../utils/reportGenerator');
const Document = require('../models/Document');

// ─── Multer config (memory storage for PDF parsing) ───────────────────────────
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    const allowed = ['text/plain', 'application/pdf'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only .txt and .pdf files are supported'), false);
  },
});

// ─── Sample corpus (used when MongoDB is empty) ───────────────────────────────
const SAMPLE_CORPUS = [
  {
    title: 'Introduction to Machine Learning',
    source: 'Sample Corpus',
    content: `Machine learning is a subset of artificial intelligence that provides systems the ability to automatically learn and improve from experience without being explicitly programmed. Machine learning focuses on the development of computer programs that can access data and use it to learn for themselves. The process begins with observations or data, such as examples, direct experience, or instruction, to look for patterns in data and make better decisions in the future.`,
  },
  {
    title: 'Climate Change Overview',
    source: 'Sample Corpus',
    content: `Climate change refers to long-term shifts in global temperatures and weather patterns. Since the 1800s, human activities have been the main driver of climate change, primarily due to the burning of fossil fuels like coal, oil and gas. Burning fossil fuels generates greenhouse gas emissions that act like a blanket wrapped around the Earth, trapping the sun's heat and raising temperatures.`,
  },
  {
    title: 'The History of the Internet',
    source: 'Sample Corpus',
    content: `The Internet is a global network of billions of computers and other electronic devices. With the Internet, it's possible to access almost any information, communicate with anyone else around the world, and do much more. The Internet was originally developed as ARPANET by the US Department of Defense in the late 1960s to connect research institutions and military installations.`,
  },
  {
    title: 'Photosynthesis in Plants',
    source: 'Sample Corpus',
    content: `Photosynthesis is a process used by plants and other organisms to convert light energy into chemical energy that, through cellular respiration, can later be released to fuel the organism's activities. This chemical energy is stored in carbohydrate molecules, such as sugars and starches, which are synthesized from carbon dioxide and water. The overall reaction of photosynthesis produces oxygen as a byproduct.`,
  },
  {
    title: 'Democracy and Governance',
    source: 'Sample Corpus',
    content: `Democracy is a system of government where the citizens exercise power by voting. In a direct democracy, the citizens as a whole form a governing body and vote directly on each issue. In a representative democracy the citizens elect representatives from among themselves. These representatives meet to form a governing body, such as a legislature. Democracy contrasts with forms of government where power is either held by an individual, such as a monarchy or dictatorship.`,
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Fetch reference documents from DB, fall back to sample corpus.
 */
async function getReferenceDocuments() {
  try {
    const docs = await Document.find({}).select('title content source').lean();
    if (docs.length > 0) return docs;
  } catch (_) {
    // MongoDB not available
  }
  return SAMPLE_CORPUS;
}

// ─── Routes ───────────────────────────────────────────────────────────────────

/**
 * POST /api/detect/text
 * Body: { text: string }
 */
router.post('/text', async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Please provide a "text" field in the request body.' });
    }

    const wordCount = text.trim().split(/\s+/).length;
    if (wordCount < 10) {
      return res.status(400).json({ error: 'Text must be at least 10 words long.' });
    }

    const references = await getReferenceDocuments();
    const report = generateReport(text, references);

    return res.json({ success: true, report });
  } catch (err) {
    console.error('Detection error:', err);
    return res.status(500).json({ error: 'Analysis failed. Please try again.' });
  }
});

/**
 * POST /api/detect/file
 * Multipart: file (.txt or .pdf)
 */
router.post('/file', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }

    let text = '';

    if (req.file.mimetype === 'application/pdf') {
      const data = await pdfParse(req.file.buffer);
      text = data.text;
    } else {
      text = req.file.buffer.toString('utf-8');
    }

    if (!text || text.trim().split(/\s+/).length < 10) {
      return res.status(400).json({ error: 'File content too short to analyze.' });
    }

    const references = await getReferenceDocuments();
    const report = generateReport(text, references);

    return res.json({
      success: true,
      filename: req.file.originalname,
      report,
    });
  } catch (err) {
    console.error('File detection error:', err);
    return res.status(500).json({ error: 'File analysis failed: ' + err.message });
  }
});

module.exports = router;
