# Silver Medcare

Silver Medcare is a full-stack medical AI assistant demo for health Q&A, drug image recognition, and drug interaction checks.

中文说明见 [README.zh-CN.md](C:\Users\Midra\Desktop\proj\Silvermedcare\README.zh-CN.md)。

## Features

- Medical health Q&A powered by a medical-domain LLM workflow
- Drug image recognition from uploaded medicine photos
- Drug interaction checking for two named medications
- Frontend and backend separated for local development and independent deployment

## Tech Stack

- Frontend: React, Vite, TypeScript, Tailwind CSS
- Backend: Node.js, Express, TypeScript
- Model services: DashScope-compatible text and vision APIs

## Project Structure

```text
Silvermedcare/
|- backend/          Express + TypeScript backend
|- frontend/         React + Vite frontend
|- start.bat         Windows local startup script
|- test.png          Sample image for testing
`- README.md
```

## Getting Started

### 1. Install dependencies

Frontend:

```bash
cd frontend
npm install
```

Backend:

```bash
cd backend
npm install
```

### 2. Configure environment variables

Backend:

```bash
copy backend\.env.example backend\.env
```

Fill in these values in `backend/.env`:

- `BAILIAN_APP_ID`
- `BAILIAN_APP_URL`
- `BAILIAN_API_KEY`
- `BAILIAN_WORKSPACE_ID` (optional depending on your DashScope setup)
- `VISION_API_KEY`
- `VISION_API_URL`
- `VISION_MODEL`
- `PORT`

Frontend:

```bash
copy frontend\.env.example frontend\.env
```

Recommended local development values:

```env
VITE_DEV_API_PROXY_TARGET=http://localhost:8000
VITE_API_BASE_URL=
```

### 3. Run the project

Option A: Windows startup script

```bat
start.bat
```

Option B: Run services manually

Frontend:

```bash
cd frontend
npm run dev -- --port 3000 --host 0.0.0.0
```

Backend:

```bash
cd backend
npm run build
npm run start
```

Default local addresses:

- Frontend: [http://localhost:3000](http://localhost:3000)
- Backend: [http://localhost:8000](http://localhost:8000)

## Build

Frontend:

```bash
cd frontend
npm run build
```

Backend:

```bash
cd backend
npm run build
```

## API Overview

- `GET /api/health` - Health check
- `POST /api/chat` - Medical Q&A
- `POST /api/image/recognize` - Drug image recognition
- `POST /api/drug/interaction` - Drug interaction check

### Example: `POST /api/chat`

```json
{
  "message": "What should a person with high blood pressure pay attention to in daily diet?"
}
```

### Example: `POST /api/drug/interaction`

```json
{
  "drug1": "Aspirin",
  "drug2": "Ibuprofen"
}
```

Example response:

```json
{
  "canTakeTogether": false,
  "message": "Taking these together may increase gastrointestinal irritation and bleeding risk."
}
```

## Notes

- This project is a demo and should not be treated as medical diagnosis or prescribing advice.
- Model-generated outputs may be inaccurate or incomplete and should be reviewed carefully in real medical scenarios.
- Do not commit real API keys or deployment secrets to GitHub.

## Release Checklist

- Copy `.env.example` files before local development
- Keep `dist`, logs, uploads, and caches out of version control
- Replace any private keys before publishing
- Add a license before open-source release if you want others to reuse the code
