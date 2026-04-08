# Project Air — Peer News Tracker

Amboro Capital · Aerospace peer monitoring tool for Hausmann Aero.

---

## Deploy to Vercel (10 minutes)

### Step 1 — GitHub
1. Go to github.com → New repository → name it `project-air`
2. Upload all files from this folder (drag & drop works)
3. Commit

### Step 2 — Vercel
1. Go to vercel.com → Sign up with GitHub (free)
2. Click "Add New Project" → Import your `project-air` repo
3. Framework: **Vite** (auto-detected)
4. Click **"Environment Variables"** before deploying:
   - Name: `VITE_ANTHROPIC_API_KEY`
   - Value: your Anthropic API key (from console.anthropic.com)
5. Click **Deploy**

Done. You'll get a URL like `project-air-xxx.vercel.app`.

---

## Local development

```bash
npm install
cp .env.example .env.local
# add your API key to .env.local
npm run dev
```

---

## How it works

- Opens with sample data instantly (no blank screen)
- Auto-fetches real YTD stock prices for all 27 companies on load
- Auto-fetches news for any company not updated in 7 days
- Data cached in localStorage — persists between sessions
- "↻ Stocks" button refreshes prices manually
- "↻ Refresh All" button updates everything

---

## Security note

The Anthropic API key is exposed in the browser bundle.
This is acceptable for a **private, personal tool**.
Do not share the URL publicly if you want to keep your key private.
For team use, add a simple Vercel password: Project Settings → Password Protection.
