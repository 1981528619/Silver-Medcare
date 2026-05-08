# Silver Medcare

Silver Medcare is a frontend-only medical AI demo. The browser calls DashScope-compatible text and vision models directly for health Q&A, drug image recognition, and drug interaction checks.

Chinese documentation: [README.zh-CN.md](C:/Users/Midra/Desktop/huoxlong/proj/Silvermedcare/README.zh-CN.md)

## Features

- Medical health Q&A powered by browser-side model requests
- Drug image recognition from uploaded medicine photos
- Drug interaction checking for two named medications
- Static-site friendly frontend build with no runtime backend dependency

## Tech Stack

- Frontend: React, Vite, TypeScript, Tailwind CSS
- Model services: DashScope-compatible text and vision APIs

## Project Structure

```text
Silvermedcare/
|- backend/          Legacy backend code, not required for frontend-only deployment
|- frontend/         React + Vite frontend
|- start.bat         Windows local startup script
|- test.png          Sample image for testing
`- README.md
```

## Getting Started

### 1. Install dependencies

```bash
cd frontend
npm install
```

### 2. Configure environment variables

```bash
copy frontend\.env.example frontend\.env
```

Fill in `frontend/.env`:

```env
VITE_BAILIAN_APP_ID=
VITE_BAILIAN_APP_URL=
VITE_BAILIAN_API_KEY=
VITE_BAILIAN_WORKSPACE_ID=
VITE_VISION_API_KEY=
VITE_VISION_API_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
VITE_VISION_MODEL=qwen3.6-flash
```

Notes:

- Configure either `VITE_BAILIAN_APP_ID` or `VITE_BAILIAN_APP_URL`.
- `VITE_BAILIAN_API_KEY` is used for text requests.
- `VITE_VISION_API_KEY` is used for image recognition requests.
- These values are bundled into the frontend build and are visible to end users.

### 3. Run locally

```bash
cd frontend
npm run dev -- --port 3000 --host 0.0.0.0
```

Default local address:

- Frontend: [http://localhost:3000](http://localhost:3000)

## Build

```bash
cd frontend
npm run build
```

The generated static files will be in `frontend/dist` and can be deployed to Vercel, Netlify, GitHub Pages, or any static hosting platform.

## Deployment

### Vercel

1. Import the repository
2. Set Root Directory to `frontend`
3. Set Build Command to `npm run build`
4. Set Output Directory to `dist`
5. Add these environment variables:
   `VITE_BAILIAN_APP_ID`
   `VITE_BAILIAN_APP_URL`
   `VITE_BAILIAN_API_KEY`
   `VITE_BAILIAN_WORKSPACE_ID`
   `VITE_VISION_API_KEY`
   `VITE_VISION_API_URL`
   `VITE_VISION_MODEL`

### Netlify

1. Import the repository
2. Set Base directory to `frontend`
3. Set Build command to `npm run build`
4. Set Publish directory to `dist`
5. Add the same `VITE_*` environment variables

### GitHub Pages

GitHub Pages is not recommended for the current setup because it typically still requires a successful local build first, and this machine currently has a Node child-process spawning issue (`spawn EPERM`).

## Notes

- This project is a demo and should not be treated as medical diagnosis or prescribing advice.
- Model-generated outputs may be inaccurate or incomplete and should be reviewed carefully in real medical scenarios.
- Frontend-only deployment exposes API keys to the browser. Use this mode only for demos, testing, or low-risk scenarios.
- If local `npm run dev` or `npm run build` fails with `spawn EPERM`, the issue is likely the local Node runtime environment rather than the project code. Vite/esbuild require Node to spawn child processes.

## Release Checklist

- Copy `.env.example` before local development
- Keep `dist` out of version control unless you intentionally publish built assets
- Replace any exposed demo keys before publishing
- Consider moving model calls behind a server or serverless function for production use
