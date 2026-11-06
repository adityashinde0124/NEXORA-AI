# NEXORA AI — Advanced Generative AI Chatbot

> *"Beyond Answers. Into Intelligence."*

![NEXORA AI Logo](frontend/public/logo.svg)

**NEXORA AI** is a production-conscious, cinematic, high-performance Generative AI conversational assistant built with **React 18**, **Vite**, **Tailwind CSS**, **Framer Motion**, **Node.js**, **Express**, **MongoDB (Mongoose)**, and the official **Google Gemini API** (`@google/genai`).

---

## 🌟 Key Features & Recent Upgrades

### 1. 🎙️ Fixed Speech Recognition & Dictation
- **Zero-Duplication Engine:** Complete overhaul of the Web Speech API lifecycle. Eliminates repeated words by separating interim previews from single-commit final recognized text via session refs.
- **Push-to-Talk & Multi-Language Support:** Instant toggle between English (`en-US`), Hindi (`hi-IN`), Spanish (`es-ES`), French (`fr-FR`), and German (`de-DE`).
- **Live Waveform & Status:** Real-time animated audio visualizer bars, live interim transcript preview, and cancel/done controls.

### 2. 🌐 Live Google Search Grounding & Web Citations
- **Official Google Search Tool (`@google/genai`):** Dynamic grounding with live web data using `tools: [{ googleSearch: {} }]`.
- **Verified Sources & Citations:** Real-time extraction of `groundingMetadata`, displaying website titles, domains, and direct external links beneath grounded answers.
- **Intelligent Fallback:** If search grounding quota is unbilled or exhausted on an API key tier, NEXORA seamlessly falls back to core model intelligence with transparent status indication.

### 3. 🔊 Full AI Voice Response (Text-to-Speech)
- **Native Web Speech Synthesis:** Reads completed answers aloud with natural cadence.
- **Full Playback Controls:** Dedicated **Play**, **Pause**, **Resume**, **Stop**, and **Replay** buttons on all AI responses.
- **Voice Settings Panel:** Customize voice models, speech rate (0.75x–1.5x), pitch, volume, and auto-speak preferences.
- **Markdown Sanitization:** Cleans Markdown hashes, URLs, and code blocks before speaking for a pleasant listening experience.

### 4. 🎧 Hands-Free Voice Conversation Mode
- **Continuous Voice Dialogue:** Holographic full-screen voice mode with turn-taking state machine (`listening` ➔ `thinking` ➔ `speaking`).
- **Echo Prevention:** Microphone is safely disarmed during AI speech to prevent audio feedback loops.
- **Instant Interrupt:** Stop button immediately cancels speech and returns to listening.

### 5. 🌌 Futuristic Brand Identity & Motion Design
- **Cinematic Intro Loader:** Full-screen animated sequence with spinning orbital rings and 0–100% counter.
- **Interactive AI Neural Orb:** Multi-layered canvas-driven particle sphere reacting to mouse parallax, listening states, and speech harmonic waves.
- **Ambient Celestial Backdrop:** Cursor-responsive spotlight glow, cybernetic grid, and floating particles.

### 6. 🎭 5 Specialized AI Personalities
1. **General Assistant:** Balanced, thoughtful, and universally adaptable.
2. **Coding Assistant:** Principal software architect mode delivering clean, idiomatic code, edge-case analysis, and complexity breakdowns.
3. **Study Assistant:** Socratic pedagogical mentor employing the Feynman technique.
4. **Creative Writer:** Imaginative narrative artisan crafting cinematic prose.
5. **Technical Explainer:** Systems communicator demystifying distributed systems and AI/ML architectures.

### 7. 📄 Multimodal Document & Image Ingestion
- Upload and analyze **PDFs**, **Images (PNG, JPG, WEBP)**, **Markdown**, and **Text** files with safe buffer extraction.

### 8. 💾 Multi-Session Conversation Persistence
- **MongoDB Atlas / Local Support:** Stores conversations, titles, timestamps, ratings, and grounding sources.
- **Guest Session Isolation:** `x-session-id` guarantees complete privacy across devices.
- **Inline Rename & Delete:** Full CRUD operations with instant optimistic UI updates.

---

## 🏗️ Project Architecture

```
NEXORA-AI/
├── frontend/
│   ├── public/logo.svg                  # Brand Emblem
│   ├── src/
│   │   ├── components/
│   │   │   ├── AIOrb/AIOrb.jsx          # Interactive Canvas AI Neural Orb (Voice/Search sync)
│   │   │   ├── Chat/ChatHeader.jsx      # Header, Markdown/JSON Export, Shortcuts
│   │   │   ├── Common/AudioWave.jsx     # Animated Audio Frequency Waveform
│   │   │   ├── Common/IntroLoader.jsx   # Intro sequence
│   │   │   ├── Input/ChatInput.jsx      # Fixed Push-To-Talk, Language Selector, Web Search Toggle
│   │   │   ├── Message/MessageItem.jsx  # Grounding Citations, Full Voice Controls (Play/Pause/Stop)
│   │   │   ├── Modals/VoiceConversationModal.jsx # Full-screen hands-free Voice Mode
│   │   │   ├── Modals/SettingsModal.jsx # Voice Settings Panel & Model Telemetry
│   │   │   └── Sidebar/Sidebar.jsx      # History, Search, Grouped Sessions
│   │   ├── context/
│   │   │   ├── ChatContext.jsx          # Chat State, Web Grounding, SSE Controller
│   │   │   ├── VoiceContext.jsx         # Speech Synthesis, Queue, Voice Settings
│   │   │   └── ThemeContext.jsx         # Visual Theme & Reduced Motion
│   │   ├── hooks/useSpeechRecognition.js# Zero-Duplication Speech Recognition Engine
│   │   ├── services/api.js              # SSE Client with Search Status stream
│   │   └── main.jsx
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── config/                      # db.js, gemini.js
│   │   ├── controllers/                 # chatController (SSE + Search Grounding)
│   │   ├── models/Conversation.js       # Mongoose Schema with Grounding Sources
│   │   ├── services/geminiService.js    # @google/genai with Google Search Grounding & Fallback
│   │   └── server.js                    # Helmet, CORS, Rate Limiting & SSE
│   ├── .env
│   ├── .env.example
│   └── package.json
│
├── .gitignore
├── README.md
└── package.json                         # Root runner
```

---

## 🚀 Quick Start Guide

### 1. Installation

```bash
# Install dependencies across root, backend, and frontend
npm run install:all
```

---

### 2. Configure Environment Variables

Edit `backend/.env`:

```env
PORT=5000
CLIENT_URL=http://localhost:5173

# Google Gemini API Key from https://aistudio.google.com
GEMINI_API_KEY=YOUR_GEMINI_API_KEY

# Gemini Model
GEMINI_MODEL=gemini-3.5-flash

# MongoDB Connection String
MONGODB_URI=mongodb://localhost:27017/nexora_ai

NODE_ENV=development
```

---

### 3. Launch the Application

From the root directory:

```bash
npm run dev
```

- **Backend API:** `http://localhost:5000`
- **Frontend App:** `http://localhost:5173`

Open your browser to:
👉 **`http://localhost:5173`**

---

## 🧪 Production Build

```bash
npm run build
```

Production bundles will be compiled to `frontend/dist/`.

---

## 📜 License

MIT License — Created for **NEXORA AI**.
