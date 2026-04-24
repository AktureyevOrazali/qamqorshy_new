## Qamqorshy

Frontend for the Qamqorshy caregiving platform.

## Architecture

- Frontend: Next.js App Router
- Backend: FastAPI on `http://127.0.0.1:8080`
- Database: PostgreSQL used only by the FastAPI backend
- Frontend API access: all requests go through Next.js rewrites from `/api/*` to `${NEXT_PUBLIC_API_URL}/api/*`

## Run locally

1. Start PostgreSQL and configure the backend in `backend_fastapi/.env`.
2. Start the FastAPI backend on port `8080`.
3. Install frontend dependencies:

```bash
npm install
```

4. Create the frontend env file:

```bash
copy .env.example .env
```

5. Start the frontend:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Environment variables

- `NEXT_PUBLIC_API_URL` - backend base URL, default `http://127.0.0.1:8080`

## Free deployment

Recommended free setup for demos and testing:

- Frontend: Vercel Hobby
- Backend: Render Free Web Service
- Database: Render Free Postgres

Important:

- Set `NEXT_PUBLIC_API_URL` in Vercel to your public backend URL, for example `https://your-backend.onrender.com`
- Set `BACKEND_CORS_ORIGINS` in Render to include both local and deployed frontend URLs
- Free Render Postgres expires after 30 days, so this setup is best for demos or short-lived deployments
