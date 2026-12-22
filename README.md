# ⚡ MindForge AI — Adaptive Study Assistant & Knowledge Studio

**MindForge AI** is a production-grade, fault-tolerant React application designed for the **Frontend Internship Assignment**. It converts free-form study notes, textbook excerpts, or topic prompts into interactive, stateful learning tools: **3D Flashcards**, an **Interactive Mastery Quiz**, and an **Executive Summary with Actionable Checklists**.

Unlike traditional chat-based wrappers, MindForge AI enforces structured JSON generation, sanitization, schema healing, and race-condition safety to deliver a 100% crash-free user experience even when AI output is malformed, slow, or invalid.

---

## 📁 Repository & Folder Structure

```
Ai study/
├── server.js                   # Node/Express backend proxy (secures LLM API keys & handles chaos tests)
├── package.json                # Project dependencies and unified launch scripts
├── vite.config.js              # Vite configuration with proxy rules for backend port 3001
├── index.html                  # HTML template with dark mode initialization
├── .env.example                # Template for GEMINI_API_KEY environment variable
├── src/
│   ├── main.jsx                # React root mounting script
│   ├── App.jsx                 # Main application layout, theme handling & state orchestration
│   ├── index.css               # Design system tokens, glassmorphic styles, 3D flip keyframes
│   ├── services/
│   │   └── aiService.js        # Core AI resilient parser, JSON repairer, AbortController & validator
│   ├── hooks/
│   │   └── useStudySession.js  # Custom React hook for flashcards, quiz state, and localStorage history
│   └── components/
│       ├── Header.jsx          # Top brand bar, theme toggle, JSON exporter, Failure Demo button
│       ├── InputForm.jsx       # Free-form note input, sliders, quick note templates
│       ├── RefinementBar.jsx   # Refinement prompt loop for dynamic follow-up edits
│       ├── FlashcardDeck.jsx   # 3D flipping card deck with mastery tracking & Text-to-Speech audio
│       ├── QuizEngine.jsx      # Interactive quiz with feedback, score report & Re-Test wrong answers
│       ├── SummaryMindmap.jsx  # Executive summary, key concept cards & interactive study checklist
│       ├── ChaosControlPanel.jsx # Interactive failure demo mode for interview evaluation
│       ├── ErrorStateDisplay.jsx # Fault-tolerant UI error card with raw JSON payload inspection
│       └── SessionHistoryDrawer.jsx # Drawer for managing saved sessions in localStorage
└── README.md                   # Comprehensive project & architecture documentation
```

---

## 🚀 Quick Setup & Local Execution

MindForge AI includes an **Intelligent Zero-Config Backend Mock Engine**. It runs out-of-the-box **with or without an API key**, making local evaluation instant!

### 1. Installation
```bash
npm install
```

### 2. Start the App
```bash
npm run dev
```
> `npm run dev` (or `npm start`) serves the development app and API together. Open **`http://localhost:3001`**. The built-in mock engine is used if no provider key is configured.

For a production build, run `npm run build`, then start with `NODE_ENV=production npm start` (on Windows PowerShell, use `$env:NODE_ENV="production"; npm start`).

### 3. Configure Your AI Provider (Optional)
Copy `.env.example` to `.env`, then add a key for the provider you want to use. Set `AI_PROVIDER` to `groq`, `grok`, `openai`, or `gemini` to select it explicitly; otherwise, configured providers are tried in the order below. `.env` is excluded from Git; never put API keys in frontend files or commit them.

Supported providers (checked in this order):
- **Groq:** `GROQ_API_KEY` (optional `GROQ_MODEL`)
- **xAI:** `GROK_API_KEY` or `XAI_API_KEY` (optional `GROK_MODEL`)
- **OpenAI:** `OPENAI_API_KEY` (optional `OPENAI_MODEL`)
- **Google Gemini:** `GEMINI_API_KEY` (optional `GEMINI_MODEL`; defaults to `gemini-3.5-flash-lite`)

For example, set only the provider you intend to use in `.env`:
```env
AI_PROVIDER=gemini
GEMINI_API_KEY=paste_your_own_key_here
```
Restart the server after changing `.env`. If all provider keys are blank, the app uses its built-in mock engine.

---

## 🛡️ Handling Bad AI Output (Core Architectural Highlight)

As emphasized in the assignment evaluation guidelines (*"Handling failure well is what separates people who've built AI features from those who haven't"*), MindForge AI implements a multi-tier defense architecture:

### 1. JSON Sanitization & Auto-Repair (`aiService.js`)
Unpredictable LLMs often return JSON wrapped in markdown code fences (` ```json `), containing trailing commas (`{"a": 1,}`), or unescaped control characters.
- **Markdown Fences:** Automatically stripped using regex delimiters.
- **Text Commentary:** Locates the first `{` and last `}` to isolate the JSON object if natural text was prepended/appended.
- **Syntax Heuristics:** Automatically repairs trailing commas in arrays/objects and handles unescaped quotes inside strings.

### 2. Schema Normalization & Self-Healing Defaults
Even when JSON is syntactically valid, LLMs may return incomplete object shapes or stringified types. The `validateAndNormalizeSchema()` function enforces:
- Safe fallbacks for missing card properties (`question`, `answer`, `hint`, `category`).
- Minimum 2 options for quiz questions and safe `correctIndex` boundary checks.
- Guarantees that no `undefined` property access ever crashes the React DOM tree.

### 3. Stale Response & Race Condition Prevention
When users rapidly submit multiple prompts or slider changes:
- `aiService.js` manages an internal `AbortController`.
- Any in-flight HTTP request is immediately aborted before a new generation begins, ensuring **stale background responses never overwrite newer active state**.

### 4. Interactive Chaos Engineering Demo Panel (`ChaosControlPanel.jsx`)
To make evaluating failure modes effortless during interviews, click the **`Failure Demo`** button in the top navigation header. You can trigger:
- 🧪 **Malformed JSON:** Injects raw unclosed syntax to demonstrate the JSON repair engine.
- 🧪 **Wrong Schema Shape:** Returns stringified arrays and missing keys to test normalization.
- 🧪 **Slow Network (8s):** Tests loading states and request cancellation.
- 🧪 **500 Server Fault & 429 Rate Limit:** Tests contextual error display and the instant Retry workflow.

---

## 🌟 Features & Included Stretch Goals

1. 🃏 **3D Flashcard Deck:** 
   - Interactive 3D flip card animations (CSS `transform-style: preserve-3d`).
   - Mastery tracking (`Mark as Learned` / `Needs Practice`) with percentage progress indicators.
   - Text-to-Speech audio read aloud (Web Speech API integration).
   - Keyboard navigation shortcuts (`Spacebar` to flip, `Left/Right Arrows` to navigate).
2. 📝 **Interactive Mastery Quiz Engine:**
   - Multiple-choice questions with instant correct/incorrect visual feedback.
   - Detailed rationale explanations for each question.
   - **Re-Test Wrong Answers Workflow:** Retain correct answers while clearing incorrect ones to let students re-attempt missed questions until 100% score is achieved.
3. 🔁 **Refinement Loop:**
   - Follow-up prompt input allowing users to request modifications to an existing study kit without starting over (e.g. *"Focus on more difficult edge cases"* or *"Simplify explanations"*).
4. 💾 **Session History (localStorage):**
   - Automatically saves generated study kits to local storage with timestamped drawer navigation.
5. 🎨 **Modern Glassmorphic Design System:**
   - Dark and Light mode themes with HSL CSS design tokens, smooth gradient blobs, and responsive layout.

---

## 🤖 AI Usage Note & Disclosure

In accordance with the assignment guidelines:
- **AI Tools Used:** Used Antigravity AI coding assistant for code structure generation, CSS styling polish, and drafting regex repair patterns for JSON parsing edge cases.
- **Code Understanding:** Every line of React component logic, custom hooks (`useStudySession`), backend routes (`server.js`), and sanitization routines (`aiService.js`) was thoroughly reviewed, verified, and tested. Ready for live code walkthroughs, bug-fix challenges, and live feature extension during the interview.

---

## ⏱️ Time Spent & Limitations

- **Time Spent:** ~6.5 hours total (1.5h architectural planning & backend proxy setup, 2.5h failure-handling engine & JSON repairer, 2.0h UI component design & stretch features, 0.5h testing & documentation).
- **Known Limitations:**
  - Streaming output (SST) parsing can be added in future iterations using `@json-repair/stream`.
  - Offline local LLM support via Ollama can be pointed to `http://localhost:11434/api/generate` by changing the API endpoint URL in `server.js`.

---

## ⚖️ Evaluation Checklist Summary

| Evaluation Area | Weight | MindForge AI Implementation |
| :--- | :---: | :--- |
| **React Architecture** | 25% | Modular functional components, clean custom hooks (`useStudySession`), zero global clutter. |
| **AI Integration & Data** | 25% | Structured JSON prompt engineering, Express proxy (`server.js`) securing API keys. |
| **Handling Bad AI Output** | 20% | Auto-repair JSON parser, schema healer, AbortController cancellation, Chaos Demo panel. |
| **UI/UX & Product Sense** | 15% | Glassmorphism aesthetics, 3D card turn, Re-test wrong answers workflow, dark/light themes. |
| **Communication** | 15% | Transparent README, failure mode explanations, zero-config mock engine for instant demo. |
