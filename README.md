# Neomi — AI Onboarding Assistant
### Neo Asset & Wealth Management

Neomi is a WhatsApp-style onboarding assistant that guides new hires from offer acceptance through their first week at Neo. Built as a web prototype simulating the WhatsApp experience.

---

## Quick Start

```bash
# 1. Clone or unzip the project
cd neomi

# 2. Install dependencies
npm install

# 3. Set up your API key
cp .env.example .env
# Edit .env and add your Anthropic API key

# 4. Run locally
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## API Key Setup

Neomi uses the Anthropic API **only** for free-text conversational fallback and HR handbook Q&A. All onboarding logic is deterministic and runs without an API key.

1. Get an API key from [console.anthropic.com](https://console.anthropic.com)
2. Copy `.env.example` to `.env`
3. Replace `sk-ant-your-key-here` with your actual key

Without an API key, Neomi will handle all structured intents (leave balance, documents, manager, Day 1 plan, policy Q&A) and only fail gracefully on open-ended questions.

---

## Test Employee IDs

Use these IDs on the login screen to experience different onboarding journeys:

| Employee ID        | Name           | Role                        | Joining        | Docs Status         |
|--------------------|----------------|-----------------------------|----------------|---------------------|
| `NEO-2024-041`     | Priya Sharma   | Associate, Private Wealth   | 14 days out    | Both pending        |
| `NEO-2024-042`     | Arjun Kapoor   | Senior Analyst, Equity      | 30 days out    | Aadhaar ✓, PAN ⏳  |
| `NEO-2024-043`     | Ananya Rao     | Software Engineer II        | 7 days out     | Both uploaded       |
| `NEO-2024-044`     | Vivek Menon    | VP, Risk & Compliance       | 60 days out    | Both pending        |
| `NEO-2024-045`     | Meera Pillai   | Operations Executive        | Tomorrow       | Both uploaded       |
| `NEO-2024-046`     | Rahul Das      | Finance Manager             | Today (Day 1)  | Both uploaded       |
| `NEO-2024-047`     | Simran Walia   | HR Business Partner         | 5 days ago     | Both uploaded       |
| `NEO-2024-INT-01`  | Kabir Negi     | Research Intern             | 5 days out     | Aadhaar ⏳, PAN ✓  |
| `NEO-2024-048`     | Tanvi Kulkarni | Marketing Associate         | 21 days out    | Aadhaar ✓, PAN ⏳  |

---

## Project Structure

```
neomi/
├── src/
│   ├── components/
│   │   ├── ChatBubble.jsx       # Message bubble (bot + user)
│   │   ├── QuickReplies.jsx     # Dismissible chip buttons
│   │   ├── TypingIndicator.jsx  # Animated 3-dot indicator
│   │   ├── UploadButton.jsx     # In-chat file upload trigger
│   │   └── Header.jsx           # WhatsApp-style top bar
│   ├── data/
│   │   ├── employees.js         # Mock employee database (9 records)
│   │   └── handbook.js          # HR policy knowledge base + topic detection
│   ├── logic/
│   │   ├── deriveProfile.js     # Deterministic onboarding profile engine
│   │   ├── onboardingStatus.js  # Date-based stage + checklist computation
│   │   └── intentDetector.js   # Keyword-based personal intent detection
│   ├── services/
│   │   └── neomiAI.js           # Anthropic API wrapper (AI fallback only)
│   ├── App.jsx                  # Main application + all flow logic
│   ├── main.jsx                 # React entry point
│   └── index.css                # Global styles + animations
├── index.html
├── vite.config.js
├── package.json
├── .env.example
└── README.md
```

---

## Architecture Decisions

### Where AI is used
- **Conversational fallback** — open-ended questions that don't match any intent
- **HR handbook Q&A** — complex policy interpretation with lightweight RAG (only the relevant handbook section is passed, not the full document)

### Where AI is NOT used
- Onboarding workflow logic (deterministic, rule-based)
- Employee data responses (leave balance, WFH, manager, notice period — all from mock DB)
- Document collection flow (state machine)
- Onboarding stage computation (pure date arithmetic)

### Intelligence Engine (`deriveProfile.js`)
Derives all onboarding behaviour from 4 inputs:
- **Role title** → seniority (senior / mid / junior) via keyword matching
- **Department** → domain (tech / investment / compliance / ops / finance / hr / marketing)
- **Employment type** → pacing and notice period assumptions
- **Domain** → Day 1 schedule and welcome context

### Lightweight RAG (`handbook.js`)
The HR handbook is split into 8 topic sections. `detectHandbookTopic()` maps user queries to the right section via keyword matching. Only the matched section is sent to the AI — not the full handbook — reducing hallucination and token cost.

---

## Build for Production

```bash
npm run build
# Output: dist/
```

---

## Requirements

- Node.js 18+
- npm 9+
- Anthropic API key (optional — for AI fallback only)
