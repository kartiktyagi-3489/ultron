<<<<<<< HEAD
# ⚡ ULTRON — Personal Voice AI Assistant

> *"All systems online, Boss."*

**ULTRON** is a futuristic, voice-first personal AI assistant web app built with **Next.js (App Router, TypeScript)**, **Tailwind CSS**, **Google Gemini 2.5 Flash**, **ElevenLabs Text-to-Speech Streaming**, **Google OAuth 2.0 (YouTube & Google Calendar)**, persistent **Synaptic Memory**, **Meeting Mode**, and **Pre-Market Morning Briefings**.

It is fully deployable to **Vercel** and installable as a **PWA** on mobile devices.

---

## 🚀 Key Features

### 1. 🎙️ Voice & Audio Core
- **Futuristic Central Core**: An animated, pulsing mechanical arc-reactor core glowing in red (`#ff3046`) and cyan (`#00f0ff`) that reacts in real-time while listening, thinking, and speaking.
- **Voice Recognition (English + Hinglish)**: Uses Web Speech API tuned for English and Indian/Hinglish speech (`"Kya chal raha hai Ultron?"`, `"Meeting kal 4 baje set karo"`).
- **Wake Word Detection**: Ultron continuously monitors for the wake phrase **"Hey Ultron"** when active.
- **ElevenLabs Streaming TTS**: Ultron speaks responses out loud using ElevenLabs streaming audio (`ELEVENLABS_VOICE_ID`) with low latency, with automated browser speech synthesis fallback.

### 2. 🧠 Gemini 2.5 Flash Brain
- **Persona**: Confident, brilliant, slightly dramatic, fiercely loyal, calls you **"Boss"**, replies in short punchy spoken sentences (1-3 lines), and speaks natural Hinglish if you do.
- **Action Intent Detection**: Automatically extracts calendar requests and personal memories from conversation.

### 3. 💾 Synaptic Memory Vault
- Ultron remembers facts about you: name, goals, preferences, habits, people, tasks, and meeting notes.
- **Auto-Extraction**: Learns facts directly from your natural voice conversations.
- **Dedicated Memory Dashboard (`/memory`)**: View, filter by category, search, edit, or delete memories.
- **Persistent Context**: Memories are automatically formatted and injected into every prompt to Gemini.

### 4. 🔴 Google Neural Hub (OAuth 2.0)
- **YouTube Data API v3**:
  - Live channel stats (Subscribers, Total Views, Video Count).
  - High-CTR viral video concept and title generator.
  - Draft comment reply generator with **Boss Approval Required** before anything is finalized.
- **Google Calendar API**:
  - View today's meetings and agenda with Google Meet links.
  - One-click voice or text event creation (`"meeting kal 4 baje set karo"`).

### 5. 🎙️ Meeting Mode (`/meeting`)
- Place your phone or laptop on speaker during any meeting or call.
- Ultron listens continuously, records live rolling transcripts, and generates a structured executive briefing:
  - Executive discussion summary
  - Action items checklist with assignees
  - Commits core takeaways directly into Ultron's long-term memory.

### 6. ☀️ Morning Briefing (`/morning`)
- One tap before the market opens:
  - Today's calendar events
  - YouTube channel traction numbers
  - Pre-market watchlist stock performance (Nifty 50, S&P 500, Nvidia, Reliance, Apple)
  - Gemini grounded market catalyst analysis with Google Search
  - Prominent mandatory notice: **"General info, not investment advice"**
  - Spoken aloud by Ultron with ElevenLabs.

---

## 🛠️ Tech Stack

- **Framework**: Next.js 15 (App Router, Server Components & Route Handlers)
- **Language**: TypeScript
- **Styling**: Tailwind CSS with custom futuristic animations & cybernetic HUD styling
- **Icons**: Lucide React
- **Authentication**: NextAuth.js (Google OAuth 2.0)
- **AI Brain**: `@google/generative-ai` (Gemini 2.5 Flash)
- **Voice Synthesis**: ElevenLabs Text-to-Speech API (Streaming audio)
- **PWA**: Web App Manifest (`manifest.json`), standalone mode, mobile responsive

---

## 💻 Local Development Setup

### 1. Prerequisites
- **Node.js**: v18+ (tested on Node.js v26.13)
- **npm** or **pnpm**

### 2. Install Dependencies
```bash
npm install --legacy-peer-deps
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Fill in your API keys in `.env.local`:
```env
# 1. Google Gemini API (Get from https://aistudio.google.com/)
GEMINI_API_KEY="AIzaSy..."

# 2. ElevenLabs TTS (Get from https://elevenlabs.io/)
ELEVENLABS_API_KEY="sk_..."
ELEVENLABS_VOICE_ID="21m00Tcm4TlvDq8ikWAM"

# 3. NextAuth Configuration
NEXTAUTH_SECRET="your-32-character-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# 4. Google Cloud OAuth 2.0 (YouTube & Google Calendar)
GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-client-secret"
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🌐 Google Cloud OAuth 2.0 Setup

To connect your YouTube channel and Google Calendar:

1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project named **Ultron AI**.
3. Under **APIs & Services** > **Library**, enable:
   - **YouTube Data API v3**
   - **Google Calendar API**
4. Under **APIs & Services** > **OAuth consent screen**:
   - User Type: **External**
   - App Name: `Ultron Voice AI`
   - User Support Email: Your email
   - Add Scopes:
     - `https://www.googleapis.com/auth/youtube.readonly`
     - `https://www.googleapis.com/auth/calendar.readonly`
     - `https://www.googleapis.com/auth/calendar.events`
   - Under **Test users**, add your own Google email address.
5. Under **APIs & Services** > **Credentials**:
   - Click **Create Credentials** > **OAuth client ID**.
   - Application type: **Web application**.
   - Name: `Ultron Web Client`.
   - **Authorized JavaScript origins**:
     - `http://localhost:3000`
     - `https://your-ultron-app.vercel.app` (your Vercel domain)
   - **Authorized redirect URIs**:
     - `http://localhost:3000/api/auth/callback/google`
     - `https://your-ultron-app.vercel.app/api/auth/callback/google`
6. Copy the **Client ID** and **Client Secret** into your `.env.local` and Vercel environment variables.

---

## 🚀 Deploying to Vercel

1. Push your code to a GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Ultron Voice AI Assistant initial commit"
   git remote add origin https://github.com/your-username/ultron-ai.git
   git push -u origin main
   ```
2. Go to [Vercel](https://vercel.com/) and click **Add New Project**.
3. Import your `ultron-ai` repository.
4. In the **Environment Variables** section, add:
   - `GEMINI_API_KEY`
   - `ELEVENLABS_API_KEY`
   - `ELEVENLABS_VOICE_ID`
   - `NEXTAUTH_SECRET` (generate with `openssl rand -base64 32`)
   - `NEXTAUTH_URL` (set to `https://your-ultron-app.vercel.app`)
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
5. Click **Deploy**.
6. Once deployed, add your Vercel production URL redirect URI:
   `https://your-ultron-app.vercel.app/api/auth/callback/google`
   to your Google Cloud Console credentials.

---

## 📱 Installing as a PWA on Your Phone

Ultron includes a Web App Manifest and mobile layout with a dedicated touch interface:

- **Android (Chrome)**:
  1. Open your deployed Ultron Vercel URL in Google Chrome.
  2. Tap the three dots menu (⋮) in the top-right corner.
  3. Tap **"Install app"** or **"Add to Home screen"**.
- **iOS (Safari)**:
  1. Open your deployed Ultron Vercel URL in Safari.
  2. Tap the **Share** button (box with upward arrow).
  3. Scroll down and tap **"Add to Home Screen"**.
  4. Tap **Add**. Ultron will now launch full-screen like a native mobile app!
=======
# ultron
>>>>>>> 3458a9722904a0593789406328b96c73b4be609b
