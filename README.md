# PlagiaCheck — AI-Based Plagiarism Detection System

A full-stack plagiarism detection system built with **React + Node.js**, using
real NLP algorithms to identify copied, paraphrased, and structurally similar text.

## 🚀 Tech Stack

| Layer     | Technology                              |
|-----------|-----------------------------------------|
| Frontend  | React 18, Vite, Tailwind CSS            |
| Backend   | Node.js, Express                        |
| Database  | MongoDB + Mongoose                      |
| NLP       | `natural` (tokenization, stemming)      |
| Algorithms| TF-IDF, Cosine Similarity, N-gram Fingerprinting, Jaccard Index, LCS |
| File Upload| Multer + pdf-parse (.txt & .pdf)       |

---

## 🧠 How the Detection Works

The system runs **4 algorithms** and combines their scores:

| Algorithm               | Weight | Purpose                                  |
|-------------------------|--------|------------------------------------------|
| N-gram Fingerprinting   | 35%    | Detects exact/near-exact copying (Winnowing algorithm) |
| TF-IDF Cosine Similarity| 30%    | Detects semantic + paraphrase similarity |
| Jaccard Similarity      | 20%    | Set-based token overlap detection        |
| Longest Common Substring| 15%    | Detects sequential copied phrases        |

---

## 📁 Project Structure

```
plagiarism-detector/
├── backend/
│   ├── server.js               # Express entry point
│   ├── .env.example            # Environment variables template
│   ├── routes/
│   │   ├── detect.js           # POST /api/detect/text & /file
│   │   └── documents.js        # CRUD for reference corpus
│   ├── utils/
│   │   ├── textProcessor.js    # Tokenization, stemming, n-grams
│   │   ├── similarity.js       # All 4 similarity algorithms
│   │   └── reportGenerator.js  # Builds full plagiarism report
│   └── models/
│       └── Document.js         # MongoDB schema
└── frontend/
    ├── src/
    │   ├── App.jsx             # Root app with routing
    │   ├── api.js              # Axios API helper
    │   ├── pages/
    │   │   ├── HomePage.jsx    # Main detector UI
    │   │   └── CorpusPage.jsx  # Manage reference corpus
    │   └── components/
    │       ├── ReportView.jsx  # Full report display
    │       ├── ScoreGauge.jsx  # Animated circular score
    │       └── SegmentCard.jsx # Individual flagged segment
    └── ...config files
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js 18+
- MongoDB (local) or MongoDB Atlas URI

### 1. Clone and install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure backend

```bash
cd backend
cp .env.example .env
# Edit .env: add your MONGO_URI if using Atlas
```

### 3. Run the app

```bash
# Terminal 1 — Backend (port 5000)
cd backend
npm run dev

# Terminal 2 — Frontend (port 5173)
cd frontend
npm run dev
```

Open: **http://localhost:5173**

> ⚡ MongoDB is optional — the system includes a built-in 5-document sample corpus as fallback.

---

## 🔌 API Endpoints

| Method | Endpoint               | Description                     |
|--------|------------------------|---------------------------------|
| POST   | /api/detect/text       | Analyze plain text              |
| POST   | /api/detect/file       | Analyze .txt or .pdf file       |
| GET    | /api/documents         | List reference corpus           |
| POST   | /api/documents         | Add document to corpus          |
| DELETE | /api/documents/:id     | Remove document from corpus     |
| GET    | /api/health            | Server health check             |

### Example request

```bash
curl -X POST http://localhost:5000/api/detect/text \
  -H "Content-Type: application/json" \
  -d '{"text": "Machine learning is a subset of artificial intelligence..."}'
```

---

## 📊 Report Output

```json
{
  "plagiarismScore": 72,
  "verdict": "High Similarity",
  "summary": "High plagiarism detected across 3 segments...",
  "analyzedWords": 145,
  "documentsChecked": 5,
  "matchedSegments": [...],
  "topMatches": [...],
  "breakdown": [...],
  "recommendations": [...]
}
```

---

## 🛠️ Future Enhancements

- [ ] Web scraping to check against live internet content
- [ ] Support for .docx files
- [ ] User authentication (JWT)
- [ ] History of past checks
- [ ] Export report as PDF
- [ ] Sentence-level highlighting in the original text
