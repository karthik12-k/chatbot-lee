# ⚡ AutoSolve AI Bot - LeetCode & GeeksforGeeks Automation Suite

An AI-powered automated problem solver bot for **LeetCode** and **GeeksforGeeks** featuring Playwright browser automation, AI code generation (Google Gemini / OpenAI), limit controls, real-time WebSocket console streaming, and a reactive dark glassmorphism web dashboard.

---

## 🌟 Key Features

- 🤖 **AI Code Generation**: Automatically generates optimal solutions in **Python 3, C++, Java, and JavaScript** using Google Gemini AI models (`gemini-2.5-flash`, `gemini-1.5-pro`, `gemini-2.0-flash`).
- 🌐 **Multi-Platform Support**: Works seamlessly on both **LeetCode** and **GeeksforGeeks** problem pages.
- 🎭 **Playwright Automation Engine**:
  - Extracts problem titles, descriptions, and starter boilerplate code.
  - Injects generated solutions directly into Monaco / Ace code editors.
  - Clicks Submit and monitors judge verdicts (`Accepted`, `Wrong Answer`, `Time Limit Exceeded`, `Compile Error`).
- 📡 **Real-Time WebSocket Terminal**: Live event logging streamed directly from the backend runner to the frontend console with filtering and auto-scroll.
- 🎛️ **Limit Controls & Auto-Retry**:
  - Configure maximum problem batch limits and submission delays.
  - Automatically feeds error trace details back to the AI prompt for intelligent auto-retries.
  - Supports **Auto-Next** link traversal for continuous problem solving.
- 🔑 **Guided Session Login**: Launch headful browser sessions to log into LeetCode or GFG and persist authentication state.
- ☁️ **Cloud & Docker Ready**: Prepared with `render.yaml` and `Dockerfile` for 1-click cloud deployment on [Render.com](https://render.com), [Railway.app](https://railway.app), or [Fly.io](https://fly.io).

---

## 🛠️ Technology Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React Icons
- **Backend**: Node.js, Express, WebSockets (`ws`), Playwright Automation
- **AI Engine**: `@google/generative-ai` (Google AI Studio Gemini API)

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js `v18+`
- npm `v9+`
- A free **Gemini API Key** from [Google AI Studio](https://aistudio.google.com/app/apikey)

### 2. Installation

Clone the repository and install dependencies:
```bash
git clone https://github.com/karthik12-k/chatbot-lee.git
cd chatbot-lee
npm install
```

Install Playwright Chromium browser binaries:
```bash
npx playwright install chromium
```

### 3. Run Locally

Start both backend server (`port 3001`) and frontend development client (`port 5173`):
```bash
npm run dev
```

Open your browser at **`http://localhost:5173`**.

---

## ⚙️ Configuration

1. Click the **Gear icon (⚙️ Settings)** in the top right header.
2. Enter your **Gemini API Key**.
3. Configure your target AI model, submission delay (ms), and max retry limit.
4. Click **Save Configuration**.

---

## ☁️ Deployment

### Deploy to Render.com

1. Go to [https://dashboard.render.com/](https://dashboard.render.com/).
2. Click **New +** -> **Blueprint**.
3. Connect your GitHub repository: `karthik12-k/chatbot-lee`.
4. Render will auto-detect `render.yaml`, run the build command, install Chromium, and deploy your live URL.

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.
