<div align="center">

<img src="assets/repo-banner.svg" alt="PrivacyLens project banner" width="100%" />

**A privacy-first self-assessment platform and conversational privacy companion.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open-C6FF55?style=for-the-badge&labelColor=171316)](https://niladri21.github.io/PrivacyLens/) [![Repository](https://img.shields.io/badge/Source-GitHub-8D294B?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Niladri21/PrivacyLens)

</div>

---

# PrivacyLens — Personal Privacy Command Center


**Know what you share. Control what you expose.**

PrivacyLens is a client-first digital privacy self-assessment platform and conversational privacy companion. It helps everyday internet users evaluate their security habits across six core domains, understand concrete risks without jargon, and receive personalized recommendations — powered by a deterministic scoring engine and an optional Google Gemini AI advisor proxied securely through Cloudflare Workers.

---

## Problem Statement

Most people have no unified way to see how their daily digital habits — password reuse, SMS-based 2FA, public social profiles, forgotten OAuth apps, background location access, and public Wi-Fi auto-join — add up to real-world exposure. Existing security tools are often technical, require granting invasive device access, or send sensitive data to third-party servers.

PrivacyLens solves this with a transparent, non-invasive self-assessment that runs in the browser, stores data locally, and pairs structured scoring with approachable AI guidance.

---

## Key Features

- **Asymmetric Organic Dashboard:** Privacy score overview, category distribution donut chart, circular category progress rings, assessment run history chart, and priority recommendation cards.
- **14-Question Privacy Audit Wizard:** Plain-language self-assessment across six weighted domains with step navigation, validation, and instant visual results.
- **Deterministic Weighted Scoring Engine:** Produces reproducible `0–100` scores, risk classifications, and severity-ranked findings (`Critical`, `High`, `Medium`, `Low`).
- **PrivacyLens Companion (Gemini AI + Rule-Based Fallback):** Conversational advisor grounded in your sanitized assessment summary via a Cloudflare Worker proxy (`gemini-3.5-flash-lite`), with automatic fallback to a curated local rule-based advisor if the Worker is unavailable or rate-limited.
- **Local-First Persistence & Explicit Controls:** Responses, score history, UI preferences, and chat history are stored in `localStorage` with explicit per-category reset controls in Settings.

---

## Assessment Categories & Scoring Methodology

### Categories & Weights (100% Total)

| Category | Weight | Focus Area |
| :--- | :---: | :--- |
| **Password Practices** | 25% | Password uniqueness, storage hygiene, breach response |
| **Two-Factor Authentication** | 20% | Coverage on core accounts and 2FA method strength |
| **Social Media Privacy** | 20% | Profile visibility and search/contact discoverability |
| **Application Permissions** | 20% | Mobile permissions, OAuth apps, browser tracker blocking |
| **Location Sharing** | 10% | Background GPS access and photo EXIF geotagging |
| **Public Wi-Fi Safety** | 5% | Hotspot/VPN habits and open-network Auto-Join |

### Scoring & Classification Bands

Each answer option maps to an explicit `0–100` score. Category scores are the rounded arithmetic mean of their question scores, and the overall Privacy Score is the rounded weighted sum across all six categories (`0–100`).

- **80–100:** Strong Protection
- **60–79:** Moderate Protection
- **40–59:** Needs Improvement
- **0–39:** High Privacy Risk

> *Note: These are prototype self-assessment classifications for educational guidance, not certified security ratings.*

---

## Technology Stack

- **Frontend:** React 19, Vite 8, Tailwind CSS v4, React Router (`HashRouter`), Recharts, Lucide React
- **State & Storage:** Browser `localStorage`
- **AI Backend Proxy:** Cloudflare Workers (Wrangler) + Google Gemini Developer API (`gemini-3.5-flash-lite`)
- **CI/CD & Hosting:** GitHub Actions + GitHub Pages (`https://niladri21.github.io/PrivacyLens/`)
- **Quality & Testing:** Oxlint, Node.js `node:test`

---

## System Architecture

```mermaid
flowchart LR
  User["User Browser (React + Vite SPA)"] -->|1. Answer 14 questions| Engine["Local Scoring Engine (src/engine)"]
  Engine -->|2. Save score & history| Storage["Browser LocalStorage"]
  User -->|3. Ask Privacy Advisor| Advisor["Advisor Client (src/advisor)"]
  Advisor -->|Sanitized summary + message| Worker["Cloudflare Worker (POST /api/chat)"]
  Worker -->|x-goog-api-key secret| Gemini["Google Gemini API (gemini-3.5-flash-lite)"]
  Gemini -->|AI response| Worker -->|JSON reply| Advisor
  Advisor -.->|Automatic fallback on error/429/no URL| LocalFallback["Local Rule-Based Advisor"]
```

---

## Local Development Setup

### 1. Frontend

```bash
git clone https://github.com/Niladri21/PrivacyLens.git
cd PrivacyLens
npm install
```

*(Optional)* To connect local frontend dev to a local or deployed Worker, create `.env.local` in the project root:

```env
VITE_ADVISOR_API_URL=http://127.0.0.1:8787/api/chat
```

Start the dev server:

```bash
npm run dev
```

Open `http://localhost:5173/`. Without `VITE_ADVISOR_API_URL`, the advisor runs in **Local Rule-Based Mode** automatically.

### 2. Cloudflare Worker (Optional for Local AI Testing)

```bash
cd backend/gemini-worker
npm install
cp .dev.vars.example .dev.vars
```

Add your Gemini API key inside `backend/gemini-worker/.dev.vars` (which is gitignored) and run:

```bash
npx wrangler dev
```

---

## Environment Variables

| Variable | Where Set | Purpose |
| :--- | :--- | :--- |
| `VITE_ADVISOR_API_URL` | `.env.local` or GitHub Actions Variable (`vars.VITE_ADVISOR_API_URL`) | Public URL of the Cloudflare Worker `POST /api/chat` endpoint |
| `GEMINI_API_KEY` | Cloudflare Worker Secret (`wrangler secret put GEMINI_API_KEY`) or `.dev.vars` | Google Gemini Developer API key (never exposed to frontend) |
| `GEMINI_MODEL` | `backend/gemini-worker/wrangler.toml` (`[vars]`) | Gemini model ID (default: `gemini-3.5-flash-lite`) |

---

## Deployment

### Cloudflare Worker

```powershell
cd backend/gemini-worker
npx wrangler login
npx wrangler secret put GEMINI_API_KEY
npx wrangler deploy
```

### GitHub Pages

1. In GitHub **Settings → Pages**, set **Source** to **GitHub Actions**.
2. In **Settings → Secrets and variables → Actions → Variables**, set `VITE_ADVISOR_API_URL` to `https://<your-worker-subdomain>.workers.dev/api/chat`.
3. Push to `main`. `.github/workflows/deploy.yml` runs `npm ci`, `npm run lint`, `npm run build`, and deploys `./dist`.

---

## Testing

```bash
npm run lint
npm run build
node --test src/engine/engine.test.mjs src/advisor/advisor.test.mjs src/utils/storage.test.mjs backend/gemini-worker/test/worker.test.mjs
```

---

## Data Handling, Privacy & Limitations

- **Zero Credential Collection:** PrivacyLens never asks for passwords, OTPs, PINs, or recovery codes.
- **No Device Scanning or Live Breach Detection:** Scores are calculated strictly from self-reported answers.
- **Minimal AI Context:** Only sanitized summary fields (`score`, `riskLevel`, `categories`, `risks`, `recommendations`) are sent to the Worker; raw question answers are stripped.
- **Single-User Local Storage:** Data is stored in browser `localStorage` with no cross-device sync or user authentication.
- **Public Worker Endpoint:** CORS restricts browser origins (`https://niladri21.github.io`, `http://localhost:5173`), but CORS is not authentication; configure a Cloudflare WAF Rate Limiting rule on `/api/chat` to protect against direct non-browser quota abuse.

---

## Future Scope

- Optional encrypted export/import of assessment snapshots.
- Cloudflare WAF / Turnstile protection for public AI endpoints.
- Multi-run comparison insights and longitudinal category tracking.
