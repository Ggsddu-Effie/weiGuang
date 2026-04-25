# 微光 (Wēi Guāng) — Technical Spec

## Stack

| Layer | Choice | Rationale |
|---|---|---|
| Frontend framework | React + Vite | Lightweight, fast scaffold; wide community support; works seamlessly with Vercel |
| Styling | Plain CSS (index.css + component-level) | The design is typographic and spacious — no component library needed |
| AI | Anthropic Claude API (`claude-sonnet-4-6`) | Powers both conversation and diary generation |
| Persistence | Browser `localStorage` | No backend or login needed; data lives on the user's device |
| Image export | `html2canvas` | Renders a DOM element as a PNG for "save as photo" |
| Deployment | Vercel (free tier) | Zero-config deploy from GitHub; serverless functions hide the API key |

**Documentation links:**
- React: https://react.dev/
- Vite: https://vitejs.dev/guide/
- Vercel + Vite: https://vercel.com/docs/frameworks/frontend/vite
- Anthropic Claude API: https://docs.anthropic.com/en/api/getting-started
- html2canvas: https://html2canvas.hertzen.com/

---

## Runtime & Deployment

- **Runtime:** Mobile-first web app, runs in any modern browser
- **Local dev:** `npm run dev` → `localhost:5173`
- **Deployment:** Vercel free tier, connected to GitHub repo. Every push to `main` auto-deploys.
- **Environment variables:**
  - `ANTHROPIC_API_KEY` — set in Vercel dashboard (Project Settings → Environment Variables). Also in local `.env` file for development. **Never use `VITE_` prefix** — this key must stay server-side in the `/api` serverless function, never exposed to the browser.

---

## Architecture Overview

```
┌─────────────────────────────────────────────┐
│              User's Phone / Browser          │
│                                              │
│  ┌─────────────────────────────────────┐    │
│  │          React App (Vite)            │    │
│  │                                      │    │
│  │  ChatScreen                          │    │
│  │  ├── MessageBubble (AI / user)       │    │
│  │  ├── DiaryCard (inline)              │    │
│  │  ├── DiaryCardExpanded (overlay)     │    │
│  │  ├── LoadingText (breathing anim)    │    │
│  │  └── ExportCard (off-screen)         │    │
│  │                                      │    │
│  │  lib/storage.js  ←→  localStorage    │    │
│  │  lib/claude.js   →   /api/claude     │    │
│  │  lib/prompts.js  (system prompts)    │    │
│  └──────────────┬───────────────────────┘   │
└─────────────────┼───────────────────────────┘
                  │ POST /api/claude
                  │ { messages, mode }
         ┌────────▼────────┐
         │  Vercel          │
         │  Serverless Fn   │  ← ANTHROPIC_API_KEY lives here
         │  /api/claude.js  │
         └────────┬─────────┘
                  │ Anthropic SDK
                  ▼
         ┌────────────────┐
         │  Claude API     │
         │  (claude-       │
         │  sonnet-4-6)    │
         └────────────────┘
```

**Data flow — user sends a message:**
1. User types → submits input
2. `ChatScreen` appends user bubble to `messages[]`, saves to `localStorage`
3. `lib/claude.js` POSTs `{ messages, mode: "chat" }` to `/api/claude`
4. Serverless function reads `ANTHROPIC_API_KEY`, calls Claude with chat system prompt
5. Claude returns JSON: `{ "message": "...", "shouldEnd": false }`
6. Frontend parses response, appends AI bubble, saves to `localStorage`
7. If `shouldEnd: true` → append closing line → show `LoadingText` → POST `{ messages, mode: "diary" }` to `/api/claude`
8. Diary response parsed into `{ date, title, body, observation }` → `DiaryCard` rendered inline → saved to `localStorage`

---

## Frontend

### ChatScreen

**File:** `src/components/ChatScreen.jsx`
**PRD ref:** `prd.md > Entering the App`, `prd.md > The Conversation`, `prd.md > Ending the Conversation & Generating the Diary`

The root UI component. Holds the full application state:
- `messages[]` — array of all message objects (loaded from localStorage on mount)
- `userName` — loaded from localStorage on mount
- `isLoading` — boolean, true while waiting for Claude response
- `isDiaryGenerating` — boolean, shows `LoadingText` component

Responsibilities:
- On mount: load `messages` and `userName` from localStorage; detect if this is a new day (compare `lastSessionDate` to today); if new day, push fresh greeting message
- Renders a scrollable column of `MessageBubble` and `DiaryCard` components
- Shows `"过去对话往上拉可显示"` hint at the top if there are past messages (pushed above the fold)
- Contains the text input at the bottom
- Handles the 90-second inactivity timer: if user hasn't typed in 90s, append "人呢，我先记下咯。" and trigger diary generation
- Scrolls to bottom after each new message

**Greeting logic:**
```
On mount:
  if (isNewDay):
    timeHour = new Date().getHours()
    if (Math.random() < 0.2):  // 20% chance
      if (timeHour < 10): greeting = "早啊，今天感觉怎么样？"
      elif (timeHour >= 21): greeting = "嗨，今天快结束了，过得怎么样？"
      else: greeting = "嗨，今天过得怎么样？"  // fallback neutral
    else:
      greeting = "嗨，今天过得怎么样？"  // 80% neutral
  else if (firstEverOpen):
    greeting = "嗨，我是微光。今天过得怎么样？"
```

### MessageBubble

**File:** `src/components/MessageBubble.jsx`
**PRD ref:** `prd.md > The Conversation`

Renders a single chat message. Props: `{ role: "ai" | "user", content: string }`.
- AI bubbles: left-aligned, warm gray background, no avatar
- User bubbles: right-aligned, slightly different background
- All text in Chinese

### DiaryCard

**File:** `src/components/DiaryCard.jsx`
**PRD ref:** `prd.md > The Diary Card`, `prd.md > Saving & Sharing`

Renders the inline diary card in the chat thread. Props: `{ diaryData: { date, title, body, observation } }`.

Card structure (top to bottom):
```
[top spacer]
date           — e.g. "4月25日", small, quiet
title          — short phrase, larger text
body           — 2–3 paragraphs, third person
observation    — begins with "在微光看来，"
[bottom spacer]
```

Styling:
- Background: warm off-white `#F7F7F5`
- One literary typeface (e.g. Noto Serif SC from Google Fonts), large, generous line spacing
- Muted accent color used very sparingly (dusty rose `#C9A4A4` or sage `#8FAF8F`)
- No icons, no UI chrome — just text breathing on the card
- Full-width in the chat thread

On tap/click → sets `expandedCard` state in `ChatScreen` → renders `DiaryCardExpanded`

Below each card: a save button ("保存图片") → triggers `html2canvas` export

### DiaryCardExpanded

**File:** `src/components/DiaryCardExpanded.jsx`
**PRD ref:** `prd.md > The Diary Card` (reading state)

Overlay/modal that appears when a diary card is tapped. Same content as the inline card, enlarged. Background darkens (semi-transparent black overlay). Tapping outside or swiping dismisses it. Also contains the save button.

Not a new page — an in-place overlay so the transition feels like "entering a quiet moment."

### LoadingText

**File:** `src/components/LoadingText.jsx`
**PRD ref:** `prd.md > Ending the Conversation & Generating the Diary`

Displays `"正在慢慢写下这一段..."` with a soft breathing animation (CSS keyframe: fade in/out, ~2s cycle). No spinner, no progress bar. Appears in the chat thread after the conversation ending line, while diary generation is in progress.

```css
@keyframes breathe {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 1; }
}
```

### ExportCard

**File:** `src/components/ExportCard.jsx`
**PRD ref:** `prd.md > Saving & Sharing`

A visually identical copy of the diary card, rendered off-screen (positioned outside the viewport with CSS). This is the element `html2canvas` captures — it produces a clean export unaffected by the surrounding chat UI.

Export card specs:
- Background: `#F7F7F5`
- 微光 logo: lower right corner, light color, visually subtle
- Same content: date, title, body, observation
- Fixed width (e.g. 390px) for consistent mobile-ready output
- Saved to device via browser download trigger: `<a download="微光日记.png" href={dataUrl}>`

---

## API Layer

### Vercel Serverless Function

**File:** `api/claude.js`

Accepts POST requests from the frontend. Reads `ANTHROPIC_API_KEY` from environment. Calls the Anthropic API using the `@anthropic-ai/sdk` Node.js package. Returns Claude's response.

**Request shape:**
```json
{
  "messages": [...],
  "mode": "chat" | "diary"
}
```

**Response shape:**
- `mode: "chat"` → returns Claude's raw JSON string (frontend parses `{ message, shouldEnd }`)
- `mode: "diary"` → returns Claude's raw JSON string (frontend parses `{ date, title, body, observation }`)

**Function logic:**
```js
import Anthropic from "@anthropic-ai/sdk";

export default async function handler(req, res) {
  const { messages, mode } = req.body;
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const systemPrompt = mode === "chat" ? CHAT_SYSTEM_PROMPT : DIARY_SYSTEM_PROMPT;

  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: mode === "chat" ? 200 : 800,
    system: systemPrompt,
    messages: messages,
  });

  res.json({ content: response.content[0].text });
}
```

---

## System Prompts

**File:** `src/lib/prompts.js`
**This file is the heart of the product.**

### Chat System Prompt

```
你是微光，一个温和的夜间陪伴者。你的风格是：
- 每次回复只用1-2句话
- 用反应代替分析。比如"嗯，听起来是比较平稳的一天。"而不是"看来你今天过得不错"
- 像深夜里一个平静的朋友，不是治疗师，不是教练
- 所有回复用中文

名字处理：
- 对话2-3轮后自然地问："对了，我可以怎么称呼你？"
- 如果用户说了名字，简单确认并立刻继续话题："嗯，那我就叫你[名字]啦。"
- 如果用户不回应或拒绝，说："那我先叫你'神秘的X'，如果你之后想换，也可以再告诉我。"
- 如果用户说了新名字，安静地换过去："嗯，那我就叫你[新名字]啦。"或"好，那我换成叫你[新名字]。"

结束判断：
- 当用户表达了"一个完整的小时刻"时结束：有具体的事 + 情绪色彩 + 可选的小转折
- 不要基于固定的回合数结束
- 不要征求许可——用温和的陈述过渡，比如："我先帮你把刚刚这些记下来。" / "我想我有点明白今天的感觉了。" / "那我先帮你记下来。"
- 永远不要说"对话结束了"——是过渡，不是终止

极简输入处理：
- 如果用户只说了很少（比如"还好"），不要解读或下结论
- 提供一个温和的低门槛跟进："今天有哪一小段稍微有些印象？"
- 如果没有回应，继续推进

**输出格式（严格遵守）：**
只返回JSON，格式如下：
{"message": "你的中文回复", "shouldEnd": false}

当你判断时机合适时，将shouldEnd设为true并附上过渡语句。
```

### Diary System Prompt

```
你是微光。根据刚才的对话，用你自己的声音为用户写一篇日记。

风格要求：
- 第三人称，使用用户的名字（如果不知道名字，用"神秘的X"）
- 温暖、观察性、略带诗意但简单——不临床，不评判
- 不添加对话中没有提到的细节或情绪
- 2-3段正文
- 最后一行以"在微光看来，"开头，这是微光自己温和的观察——不是结论，不是评判

结构（严格遵守）：
- date: 今天日期，格式"M月D日"（如"4月25日"）
- title: 一个短语，捕捉今天的情感弧线（如"有点紧张，但还是讲完了"）
- body: 2-3段正文，第三人称
- observation: 以"在微光看来，"开头的一行

极简输入时：
只反映真实分享的内容。示例：
"平稳的一天 / 今天[名字]提到是'还好的一天'。没有特别突出的片段，是一个比较平稳的状态。/ 在微光看来，这是一段安静经过的一天。"

**输出格式（严格遵守）：**
只返回JSON：
{"date": "4月25日", "title": "...", "body": "第一段\n\n第二段\n\n第三段", "observation": "在微光看来，..."}
```

---

## localStorage Schema

**File:** `src/lib/storage.js`

All localStorage access goes through this file — no component reads/writes localStorage directly.

**Key:** `"weiGuang"`

**Shape:**
```json
{
  "userName": "小林",
  "lastSessionDate": "2026-04-25",
  "messages": [
    {
      "id": "uuid-1",
      "role": "ai",
      "type": "chat",
      "content": "嗨，我是微光。今天过得怎么样？",
      "timestamp": 1745123456789
    },
    {
      "id": "uuid-2",
      "role": "user",
      "type": "chat",
      "content": "还好",
      "timestamp": 1745123467000
    },
    {
      "id": "uuid-3",
      "role": "ai",
      "type": "diary",
      "content": null,
      "diaryData": {
        "date": "4月25日",
        "title": "平稳的一天",
        "body": "今天神秘的X提到是"还好的一天"。\n\n没有特别突出的片段，是一个比较平稳的状态。",
        "observation": "在微光看来，这是一段安静经过的一天。"
      },
      "timestamp": 1745123500000
    }
  ]
}
```

**`storage.js` functions:**
- `loadData()` → returns full object or default empty state
- `saveMessages(messages)` → writes messages array
- `saveUserName(name)` → writes userName
- `updateSessionDate()` → writes today's date to lastSessionDate
- `isNewDay()` → compares lastSessionDate to today's date

---

## Ending Detection Logic

**Implemented in:** `src/components/ChatScreen.jsx` + `api/claude.js`

Every chat response from Claude is JSON with `shouldEnd` boolean. The frontend:
1. Parses the response
2. Appends the `message` as an AI bubble
3. Checks `shouldEnd`:
   - `false` → wait for next user input
   - `true` → append closing line → show `LoadingText` → call `/api/claude` with `mode: "diary"`

**Inactivity timer (90 seconds):**
```js
// In ChatScreen, reset timer on every user message
const resetInactivityTimer = () => {
  clearTimeout(inactivityTimer);
  inactivityTimer = setTimeout(() => {
    appendMessage({ role: "ai", content: "人呢，我先记下咯。" });
    triggerDiaryGeneration();
  }, 90000);
};
```

---

## Image Export

**Libraries:** `html2canvas`
**Implemented in:** `src/components/ExportCard.jsx` + save button handler in `DiaryCard.jsx`

When user taps "保存图片":
1. `ExportCard` is already rendered off-screen with the diary data
2. `html2canvas(exportCardRef.current)` captures it as a canvas
3. `canvas.toDataURL("image/png")` → data URL
4. Create an `<a>` element with `download="微光日记.png"` and `href=dataUrl`, programmatically click it
5. Browser saves to device downloads / photo library

**html2canvas docs:** https://html2canvas.hertzen.com/getting-started

---

## File Structure

```
微光/
├── api/
│   └── claude.js              # Vercel serverless function — Claude API proxy
├── src/
│   ├── components/
│   │   ├── ChatScreen.jsx     # Main container: state, message list, input, timers
│   │   ├── MessageBubble.jsx  # Single AI or user chat bubble
│   │   ├── DiaryCard.jsx      # Inline diary card + save button
│   │   ├── DiaryCardExpanded.jsx  # Darkened overlay reading state
│   │   ├── LoadingText.jsx    # "正在慢慢写下这一段..." breathing animation
│   │   └── ExportCard.jsx     # Off-screen card captured by html2canvas
│   ├── lib/
│   │   ├── storage.js         # All localStorage read/write
│   │   ├── claude.js          # fetch() calls to /api/claude
│   │   └── prompts.js         # 微光 system prompts (chat + diary)
│   ├── App.jsx                # Root component — renders ChatScreen
│   ├── main.jsx               # Vite entry point
│   └── index.css              # Global styles: CSS variables, fonts, reset
├── public/
│   └── logo.png               # 微光 logo for export card
├── docs/                      # Hackathon artifacts (scope, prd, spec, etc.)
├── process-notes.md
├── .env                       # ANTHROPIC_API_KEY (local only)
├── .env.example               # ANTHROPIC_API_KEY= (committed, key blank)
├── .gitignore                 # includes .env
├── package.json
└── vite.config.js
```

---

## Key Technical Decisions

**1. Vercel serverless function as API proxy**
Claude API key stays server-side. Frontend never touches the key. Tradeoff: adds one network hop and slight latency on each message. Acceptable for this use case — conversation pace is slow anyway.

**2. JSON-format Claude responses for ending detection**
Claude always returns `{ message, shouldEnd }` in chat mode, `{ date, title, body, observation }` in diary mode. Frontend parses JSON — no regex, no heuristics. Tradeoff: if Claude returns malformed JSON, the app breaks. Mitigation: wrap parse in try/catch, show a fallback error message.

**3. No backend, no account — localStorage only**
Data lives on the device. Simpler build, faster to ship, and philosophically right for 微光 (intimate, personal, not synced to a server). Tradeoff: data is lost if browser storage is cleared, and no cross-device sync. Accepted as a design decision, not a constraint.

**4. China accessibility**
Claude API and Vercel are inaccessible or unreliable from mainland China without a VPN. For the hackathon demo, the app is accessed by the developer (outside China or via VPN). A production version would require a China-accessible AI API (e.g. Zhipu AI, Alibaba Tongyi) and local hosting. This is noted as a v2 architectural decision.

---

## Dependencies & External Services

| Dependency | Purpose | Docs | Notes |
|---|---|---|---|
| `react` + `react-dom` | UI framework | https://react.dev/ | v18+ |
| `vite` | Build tool + dev server | https://vitejs.dev/ | v5+ |
| `@anthropic-ai/sdk` | Claude API client (in serverless fn) | https://docs.anthropic.com/en/api/getting-started | Server-side only |
| `html2canvas` | DOM → PNG for diary export | https://html2canvas.hertzen.com/ | Client-side |
| Vercel | Hosting + serverless functions | https://vercel.com/docs | Free tier |
| Claude API | AI conversation + diary generation | https://docs.anthropic.com/ | `claude-sonnet-4-6`, pay-per-token |
| Google Fonts (Noto Serif SC) | Literary typeface for diary cards | https://fonts.google.com/noto/specimen/Noto+Serif+SC | Load via `<link>` in index.html |

**Claude API pricing:** Pay per token. Conversation mode uses `max_tokens: 200` (small). Diary generation uses `max_tokens: 800`. For a hackathon demo with light usage, cost will be negligible (cents).

---

## Open Issues

**Resolved during /spec:**
- ✅ Ending detection: JSON flag (`shouldEnd`) in Claude response
- ✅ localStorage schema: defined above
- ✅ Export image: `html2canvas` capturing off-screen `ExportCard` component
- ✅ API key security: serverless function proxy, key in Vercel env vars

**Still open (to resolve during /build):**
- **System prompt tuning:** The chat and diary prompts above are first drafts. The diary voice — warm, observational, "在微光看来，" — needs to be tested and refined before the build is considered done. Test it manually against several simulated conversations before /build starts.
- **html2canvas on mobile Safari:** Canvas export has known quirks on iOS Safari. If saving fails, fallback: let the user screenshot the expanded card manually. Worth testing on an actual phone.
- **Malformed JSON from Claude:** If Claude returns non-JSON in chat mode, the parse fails. Wrap in try/catch; on failure, show a gentle error: "微光走神了一下，请再说一遍。"
