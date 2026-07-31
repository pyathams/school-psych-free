# Session Notes — Free Deployment (Vercel + Neon + Groq)

A single Next.js app (frontend + backend as API routes) you can push to
Vercel for $0/month. No local server, no Docker, no ongoing hosting cost.

## What changed vs. the local-first version

| | Local version | This free version |
|---|---|---|
| Transcription | faster-whisper, on your machine | Groq's hosted Whisper API (free tier) |
| Report generation | Ollama + Qwen2.5, on your machine | Groq's hosted Llama 3.3 70B (free tier) |
| Database | Local Postgres | Neon (free-tier hosted Postgres) |
| Audio storage | Saved to `/storage` | **Not stored at all** — transcribed in-memory, then discarded |
| Hosting | Your own server | Vercel (free tier) |

**The honest tradeoff:** audio and transcript text are sent to Groq's API for
processing. If your district has policies about sending student data to
third-party services, check with them before using this in production —
that's a policy decision, not something this code can resolve for you.

## Setup (about 15 minutes)

### 1. Get a free Neon database
- Sign up at https://neon.tech (free tier, no card required)
- Create a project, copy the connection string it gives you
- Open the Neon SQL Editor and paste in the contents of `schema.sql` from
  this project, then run it

### 2. Get a free Groq API key
- Sign up at https://console.groq.com (free tier, no card required)
- Create an API key under **API Keys**

### 3. Push this project to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
gh repo create school-psych-assistant --private --source=. --push
# (or create a repo on github.com and follow its push instructions)
```

### 4. Deploy on Vercel
- Go to https://vercel.com/new, import the GitHub repo
- Before clicking Deploy, add two environment variables:
  - `DATABASE_URL` — your Neon connection string
  - `GROQ_API_KEY` — your Groq API key
- Click **Deploy**

That's it — Vercel builds and hosts both the frontend and the API routes
together. Every push to your `main` branch redeploys automatically.

## Local development

```bash
npm install
cp .env.local.example .env.local   # fill in your Neon + Groq values
npm run dev
```

Open http://localhost:3000.

## Free-tier limits to know about

- **Groq**: generous free rate limits, but they exist — if you hit them
  during heavy use, requests will briefly fail. Fine for a single
  psychologist's caseload; may need a paid Groq tier for a whole district.
- **Neon free tier**: 0.5 GB storage. Since only text is stored (no audio),
  this comfortably covers thousands of sessions.
- **Vercel function timeout**: ~60 seconds per request on the free tier.
  Very long recordings (many minutes) may need to be split into shorter
  clips, since transcription + report generation happen in one request.
- **No audio retention**: this is a privacy plus, but means if the
  transcription step fails, you can't retry from the same audio — you'd
  need to re-record.

## Still missing for real production use

- **Authentication** — there's no login yet. Don't put real student data
  behind a public URL without adding one (e.g. NextAuth with your district's
  SSO, or at minimum a password gate).
- **Audit logging** — who viewed/edited what, and when.
- **Rate limiting / abuse protection** on the public API routes.

## Safety boundary (unchanged from the local version)

The AI's system prompt (`lib/ai.ts`) explicitly forbids diagnosis, risk
assessment, and clinical recommendations, and frames every output as an
editable draft. A report only counts as final after the psychologist clicks
**Approve & save** in the UI — exports are locked until then.
