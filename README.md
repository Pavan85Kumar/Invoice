# InvoiceSnap

**AI-powered invoice parser and dashboard for small businesses.**

Upload invoices (PDF or image) and let AI automatically extract vendor details, amounts, dates, and line items. View spending analytics, track payment status, and manage all invoices in one clean dashboard.

![Dashboard Preview](docs/dashboard-preview.png)

## Features

- **Drag & Drop Upload** — Upload PDFs, PNGs, JPGs, GIFs, or WEBP files
- **AI Data Extraction** — Automatically extracts vendor, amounts, dates, invoice numbers using OCR + OpenAI
- **Smart Dashboard** — Visualize spending with charts, track pending/paid amounts
- **Invoice Management** — Filter, search, mark as paid, download original files
- **Responsive Design** — Works on desktop, tablet, and mobile

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + Vite + Tailwind CSS + Recharts |
| Backend | Python + Flask + SQLAlchemy |
| AI/OCR | Tesseract OCR + OpenAI GPT-3.5 (optional) |
| Database | SQLite (dev) / PostgreSQL (prod) |

## Quick Start

### Prerequisites
- Python 3.9+
- Node.js 20+
- [Tesseract OCR](https://github.com/tesseract-ocr/tesseract) installed
- (Optional) Poppler for PDF support

### 1. Clone & Setup Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

**Configure environment:**
```bash
cp .env.example .env
# Edit .env and add your OpenAI API key (optional)
```

**Run backend:**
```bash
python app.py
# Server runs on http://localhost:5000
```

### 2. Setup Frontend

```bash
cd frontend
npm install
npm run dev
# App runs on http://localhost:5173
```

The frontend is pre-configured to proxy API calls to `localhost:5000`.

### 3. Try It Out

1. Open http://localhost:5173
2. Go to **Upload Invoice**
3. Drag & drop a PDF or image of an invoice
4. Watch AI extract data automatically
5. View your dashboard and analytics

## Project Structure

```
invoicesnap/
├── backend/
│   ├── app.py                 # Flask API
│   ├── ai_service/
│   │   └── extractor.py       # OCR + AI extraction logic
│   ├── uploads/               # Uploaded files
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   ├── pages/             # Dashboard, Upload, Invoices
│   │   ├── hooks/             # useInvoices, useAnalytics
│   │   ├── services/          # API client
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/upload` | Upload & extract invoice |
| GET | `/api/invoices` | List all invoices |
| GET | `/api/invoices/<id>` | Get single invoice |
| PUT | `/api/invoices/<id>` | Update invoice |
| DELETE | `/api/invoices/<id>` | Delete invoice |
| GET | `/api/analytics` | Dashboard analytics |
| GET | `/api/invoices/<id>/file` | Download original file |

## Deployment

### Backend (Render/Railway)
1. Push to GitHub
2. Connect repo to Render or Railway
3. Set environment variables
4. Add PostgreSQL database

### Frontend (Vercel/Netlify)
1. Connect `frontend/` folder
2. Set build command: `npm run build`
3. Set output directory: `dist`
4. Add environment variable: `VITE_API_URL=https://your-api.com`

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `FLASK_APP` | Flask entry point | Yes |
| `DATABASE_URL` | DB connection string | Yes |
| `OPENAI_API_KEY` | For AI extraction | No (falls back to regex) |
| `UPLOAD_FOLDER` | File storage path | Yes |
| `MAX_CONTENT_LENGTH` | Max file size (bytes) | Yes |

## License

MIT

---

Built with ❤️ for small businesses who are tired of manual data entry.
