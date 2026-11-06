# NEXORA AI — Advanced Generative AI Chatbot

> *"Beyond Answers. Into Intelligence."*

![NEXORA AI Logo](frontend/public/logo.svg)

**NEXORA AI** is a production-conscious, cinematic, high-performance Generative AI conversational assistant built with **React 18**, **Vite**, **Tailwind CSS**, **Framer Motion**, **Node.js**, **Express**, **MongoDB (Mongoose)**, and the official **Google Gemini API** (`@google/genai`).

---

## 🌟 Key Features

### 1. 🌌 Futuristic Brand Identity & Motion Design
- **Cinematic Intro Loader:** Full-screen animated sequence featuring the quantum NEXORA emblem, dynamic progress line, and percentage indicator.
- **Interactive AI Neural Orb:** A multi-layered canvas-driven particle sphere with breathing cycles, mouse parallax tracking, and state-adaptive morphing (`idle`, `thinking`, `responding`).
- **Ambient Celestial Backdrop:** Cursor-responsive spotlight glow, subtle cybernetic grid, and floating particles.
- **Fluid Layout Transitions:** Seamless animated handoff between the Landing/Home hero state and active conversation viewport without abrupt page reloads.

### 2. ⚡ Real-Time Streaming & Google Gemini Intelligence
- **Server-Sent Events (SSE):** Progressive token delivery with animated typing cursor and auto-scroll tracking.
- **Model Flexibility:** Configured for `gemini-2.5-flash` or `gemini-1.5-flash` via environment variables.
- **Memory & Conversation Pruning:** Maintains conversational context for natural multi-turn follow-ups without token saturation.
- **Graceful Fallback Engine:** Live preview and guidance even before entering an API key.

### 3. 🎭 5 Specialized AI Personalities
1. **General Assistant:** Balanced, thoughtful, and universally adaptable.
2. **Coding Assistant:** Principal software architect mode delivering idiomatic, production-grade code, edge-case analysis, and algorithmic complexity breakdowns.
3. **Study Assistant:** Socratic pedagogical mentor employing the Feynman technique and structured study notes.
4. **Creative Writer:** Imaginative narrative artisan crafting cinematic prose and evocative storytelling.
5. **Technical Explainer:** Demystifies distributed systems, quantum computing, and ML architectures.

### 4. 📄 Multimodal Document & Image Ingestion
- Upload and analyze **PDFs**, **Images (PNG, JPG, WEBP)**, **Markdown**, and **Text** files.
- Memory-safe buffering with extraction via `pdf-parse` and Gemini `inlineData` encoding.
- Staged attachment preview pills with file removal before sending.

### 5. 💾 Multi-Session Conversation Persistence
- **MongoDB Atlas / Local Support:** Stores conversations, metadata, timestamps, and ratings.
- **Guest Session Isolation:** Isolated user experiences via `x-session-id` preventing data crossover.
- **Instant Search & History Grouping:** Conversations grouped by *Today*, *Yesterday*, *Previous 7 Days*, and *Older*.
- **Inline Rename & Delete:** Full CRUD capabilities with instant feedback.
- **Zero-Crash In-Memory Fallback:** Operates seamlessly even if MongoDB is momentarily offline or in standalone mode.

### 6. 🎨 Syntax Highlighting & Response Formatting
- Full GitHub-Flavored Markdown support (`remark-gfm`).
- Syntax-highlighted code blocks with language labels and one-click clipboard copying.
- Response regeneration, retry failed messages, and like/dislike rating actions.

---

## 🏗️ Project Architecture

```
NEXORA-AI/
├── frontend/                     # React + Vite + Tailwind SPA
│   ├── public/logo.svg           # Brand emblem
│   ├── src/
│   │   ├── components/
│   │   │   ├── AIOrb/            # Interactive Canvas 2D/3D AI Orb
│   │   │   ├── Chat/             # Header, Suggested Prompts
│   │   │   ├── Common/           # IntroLoader, AmbientBackground, Toast
│   │   │   ├── Input/            # ChatInput, FileUploadPreview, PersonalitySelector
│   │   │   ├── Message/          # MessageList, MessageItem, CodeBlock, TypingIndicator
│   │   │   ├── Modals/           # SettingsModal
│   │   │   └── Sidebar/          # Sidebar, search, grouped history, rename/delete
│   │   ├── context/              # ChatContext, ThemeContext
│   │   ├── pages/                # Home.jsx, ChatPage.jsx
│   │   ├── services/             # API client & SSE streaming reader
│   │   ├── utils/                # Session manager, formatters
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── backend/                      # Node.js + Express API
│   ├── src/
│   │   ├── config/               # db.js, gemini.js
│   │   ├── controllers/          # chatController, conversationController, uploadController
│   │   ├── middleware/           # sessionMiddleware, errorHandler
│   │   ├── models/               # Conversation.js (Mongoose Schema)
│   │   ├── routes/               # chatRoutes, conversationRoutes, uploadRoutes
│   │   ├── services/             # geminiService, conversationStore, personalityService
│   │   └── server.js             # Express app entry
│   ├── .env.example
│   ├── .env
│   └── package.json
│
├── .gitignore
├── README.md
└── package.json                  # Root runner (concurrently)
```

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js:** v18.0.0 or higher (Tested on Node v24+)
- **npm:** v9.0.0 or higher
- **MongoDB:** (Optional) Local MongoDB or free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) URI.
- **Google Gemini API Key:** Free from [Google AI Studio](https://aistudio.google.com).

### 1. Installation

Clone or open the repository directory, then run:

```bash
# Install dependencies across root, backend, and frontend
npm run install:all
```

Or install individually:
```bash
npm install
cd backend && npm install
cd ../frontend && npm install
```

---

### 2. Configure Environment Variables

Edit `backend/.env`:

```env
PORT=5000
CLIENT_URL=http://localhost:5173

# Google Gemini API Key from https://aistudio.google.com
GEMINI_API_KEY=YOUR_GEMINI_API_KEY

# Gemini Model (e.g., gemini-2.5-flash or gemini-1.5-flash)
GEMINI_MODEL=gemini-2.5-flash

# MongoDB Connection String (leave default for local MongoDB or Atlas URI)
MONGODB_URI=mongodb://localhost:27017/nexora_ai

NODE_ENV=development
```

> **Note:** If you run without a `GEMINI_API_KEY` initially, the system will launch in exploration preview mode and guide you to input your key. If MongoDB is offline, it will safely store sessions in memory.

---

### 3. Launch the Application

From the root directory:

```bash
npm run dev
```

This starts both:
- **Backend API:** `http://localhost:5000`
- **Frontend SPA:** `http://localhost:5173`

Open your browser to:
👉 **`http://localhost:5173`**

---

## 🧪 Production Build & Verification

To verify or generate production bundles:

```bash
# Build frontend with Vite
npm run build
```

Production output will be generated in `frontend/dist/`.

---

## 🔒 Security Best Practices Implemented

- **Helmet Security Headers:** Defends against XSS, clickjacking, and MIME-sniffing.
- **Server-Side API Key Protection:** The `GEMINI_API_KEY` is strictly confined to the backend and never exposed in browser network tabs or client bundles.
- **Rate Limiting:** Protects the AI gateway against spam and DDoS (`express-rate-limit`).
- **Session Isolation:** `x-session-id` guarantees conversations are bound to the specific browser session and cannot be accessed across boundaries.
- **File Upload Guardrails:** Strict 10MB limits with file-type whitelisting (PDF, PNG, JPG, WEBP, TXT).

---

## 🌐 Production Deployment

### Frontend (Vercel / Netlify)
1. Set Root Directory to `frontend`.
2. Build Command: `npm run build`
3. Output Directory: `dist`
4. Set Environment Variable: `VITE_API_URL=https://your-backend-api.com` (if decoupled from proxy).

### Backend (Render / Railway / AWS EC2)
1. Set Root Directory to `backend`.
2. Start Command: `npm start`
3. Configure Environment Variables:
   - `GEMINI_API_KEY`
   - `GEMINI_MODEL=gemini-2.5-flash`
   - `MONGODB_URI=mongodb+srv://...`
   - `CLIENT_URL=https://your-frontend-domain.com`

---

## 📜 License

MIT License — Created for **NEXORA AI**.

