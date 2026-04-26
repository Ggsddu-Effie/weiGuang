<!-- Every item MUST use the five-field format below. /build reads each item
     and relies on all five fields being present and consistently formatted.
     The header encodes methodology choices so /build doesn't re-ask. -->

# Build Checklist

## Build Preferences

- **Build mode:** Step-by-step
- **Comprehension checks:** Yes — after each step, ask a short question to deepen understanding
- **Git:** Commit after each item with message: "Complete step N: [title]"
- **Verification:** Yes — after each step, learner runs the app and confirms what they see before moving on
- **Check-in cadence:** Learning-driven — explain why choices were made, how pieces connect, what each part does

## Checklist

- [x] **1. Project scaffold**
  Spec ref: `spec.md > Stack`, `spec.md > Runtime & Deployment`, `spec.md > File Structure`
  What to build: Scaffold a Vite + React project. Create the full directory structure from the spec: `src/components/` (empty files for ChatScreen, MessageBubble, DiaryCard, DiaryCardExpanded, LoadingText, ExportCard), `src/lib/` (empty files for storage.js, claude.js, prompts.js), `api/` (empty claude.js), `public/` (placeholder logo.png). Create `.env` with `ANTHROPIC_API_KEY=` (blank), `.env.example` with same, `.gitignore` that excludes `.env`. Add Noto Serif SC font via `<link>` in `index.html`. Set up `index.css` with CSS variables (--color-bg: #F7F7F5, --color-accent: #C9A4A4) and a basic reset. `App.jsx` renders a placeholder `<div>微光</div>`. Install dependencies: `react`, `react-dom`, `vite`, `html2canvas`. In `api/`, install `@anthropic-ai/sdk` (for the serverless function).
  Acceptance: `npm run dev` starts without errors. Opening localhost:5173 shows the placeholder text "微光" with no console errors. File structure matches the spec exactly.
  Verify: Run `npm run dev` in terminal. Open localhost:5173 in browser. Confirm "微光" appears and the browser console shows no errors. Open the file tree and confirm all folders and files exist.

- [x] **2. Vercel serverless function + API client**
  Spec ref: `spec.md > API Layer > Vercel Serverless Function`
  What to build: Fill in `api/claude.js` — the Vercel serverless function that reads `ANTHROPIC_API_KEY` from environment, accepts POST requests with `{ messages, mode }`, calls Claude (`claude-sonnet-4-6`) using `@anthropic-ai/sdk`, and returns `{ content: response.content[0].text }`. Use `max_tokens: 200` for chat mode and `max_tokens: 800` for diary mode. Fill in `src/lib/claude.js` — a `sendMessage(messages, mode)` function that does `fetch("/api/claude", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages, mode }) })` and returns the parsed JSON. Add `ANTHROPIC_API_KEY=your_real_key` to the local `.env` file. Add a `vercel.json` if needed for local dev with `vercel dev`.
  Acceptance: Calling `sendMessage([{ role: "user", content: "你好" }], "chat")` from the browser console (or a temporary test button in App.jsx) returns a response from Claude without errors. The API key is never visible in the browser's network tab request — only in the serverless function environment.
  Verify: Add a temporary test button to App.jsx that calls `sendMessage` and logs the result. Click it. Open browser DevTools → Network tab → confirm the request goes to `/api/claude` and the response contains a `content` field. Confirm the request body does NOT contain the API key.

- [x] **3. System prompts**
  Spec ref: `spec.md > System Prompts`
  What to build: Fill in `src/lib/prompts.js` with both prompts exactly as written in the spec. `CHAT_SYSTEM_PROMPT` encodes 微光's personality (1–2 sentence reactive replies, name-ask after 2–3 turns, ending detection via `shouldEnd`, minimal input handling, all Chinese, strict JSON output format `{"message": "...", "shouldEnd": false}`). `DIARY_SYSTEM_PROMPT` encodes the diary voice (third-person, warm, observational, "在微光看来，" closing, strict JSON output `{"date": "...", "title": "...", "body": "...", "observation": "..."}`). Wire both prompts into `api/claude.js` so the correct prompt is selected by `mode`. Test manually: send a few messages in chat mode and trigger a diary generation to hear 微光's actual voice.
  Acceptance: Chat mode returns valid JSON `{"message": "...", "shouldEnd": false}` in Chinese, 1–2 sentences, warm and reactive. After enough conversation, `shouldEnd` flips to `true`. Diary mode returns valid JSON with all four fields in 微光's voice, ending with "在微光看来，...".
  Verify: Use the temporary test button from step 2 to send 3–4 chat messages and check the responses feel like 微光. Then trigger a diary call with those messages and read the output. If the voice feels off, adjust the prompts now before moving on.

- [x] **4. localStorage schema**
  Spec ref: `spec.md > localStorage Schema`
  What to build: Fill in `src/lib/storage.js` with all five functions. `loadData()` — reads the `"weiGuang"` key from localStorage and returns the full object, or a default empty state `{ userName: null, lastSessionDate: null, messages: [] }` if nothing exists. `saveMessages(messages)` — writes the messages array to the stored object. `saveUserName(name)` — writes userName. `updateSessionDate()` — writes today's date as `"YYYY-MM-DD"` string. `isNewDay()` — compares `lastSessionDate` to today's date string and returns true if they differ or if lastSessionDate is null.
  Acceptance: Calling `saveMessages([...])` then `loadData()` returns the correct messages. Calling `saveUserName("小林")` then `loadData()` returns `userName: "小林"`. `isNewDay()` returns true on first run (no stored date), false after `updateSessionDate()` is called.
  Verify: Open browser DevTools → Console. Call `saveMessages([{id:"1", role:"ai", type:"chat", content:"嗨", timestamp: Date.now()}])` then `loadData()` and confirm the message is there. Open DevTools → Application → Local Storage → confirm the `weiGuang` key exists with correct structure.

- [x] **5. ChatScreen + MessageBubble**
  Spec ref: `spec.md > Frontend > ChatScreen`, `spec.md > Frontend > MessageBubble`
  What to build: Build `ChatScreen.jsx` — the root UI component. State: `messages[]` (loaded from localStorage on mount via `loadData()`), `userName` (loaded from localStorage), `isLoading` (false), `isDiaryGenerating` (false). On mount: call `isNewDay()` — if true, push the greeting message to `messages[]` and call `updateSessionDate()`. Greeting logic: if first ever open, greeting is "嗨，我是微光。今天过得怎么样？"; on new-day open, 80% chance neutral "嗨，今天过得怎么样？", 20% chance time-of-day variant (before 10am: "早啊，今天感觉怎么样？"; after 9pm: "嗨，今天快结束了，过得怎么样？"). Render a scrollable column of `MessageBubble` components. Show "过去对话往上拉可显示" hint at top if past messages exist. Text input at the bottom. Scrolls to bottom after each new message. Build `MessageBubble.jsx` — props: `{ role: "ai" | "user", content: string }`. AI bubbles: left-aligned, warm gray background. User bubbles: right-aligned, slightly different background. Style in `index.css`.
  Acceptance: App shows the greeting message on first open. Typing in the input and pressing Enter/send adds a user bubble (right-aligned). AI and user bubbles are visually distinct. Past messages load on refresh. "过去对话往上拉可显示" appears when there's history.
  Verify: Run `npm run dev`. Confirm greeting appears. Type a message and confirm a right-aligned bubble appears. Refresh — confirm the bubble is still there (loaded from localStorage). Open the app a second time — confirm the "过去对话" hint appears.

- [x] **6. Live AI conversation**
  Spec ref: `spec.md > Frontend > ChatScreen` (data flow section), `spec.md > Ending Detection Logic`
  What to build: Wire `lib/claude.js` into `ChatScreen`. When the user submits a message: (1) append user bubble to `messages[]`, save to localStorage; (2) set `isLoading: true`, disable input; (3) call `sendMessage(messages, "chat")`; (4) parse the response JSON `{ message, shouldEnd }`; (5) append AI bubble, save to localStorage, set `isLoading: false`; (6) if `shouldEnd: true`, append the closing transition line (one of: "我先帮你把刚刚这些记下来。" / "我想我有点明白今天的感觉了。" / "那我先帮你记下来。") and store that `shouldEnd` state for step 7. Also save `userName` to localStorage whenever Claude's response implies a name was learned (handle this by checking if Claude's message includes a name acknowledgment pattern — or simply update userName via a manual trigger for now; full name detection can be refined in step 3's prompt testing). Wrap JSON parse in try/catch — on failure show: "微光走神了一下，请再说一遍。"
  Acceptance: A full conversation works end-to-end: user types → AI responds in 微光's voice → messages persist on refresh → after enough turns, `shouldEnd: true` triggers the closing line.
  Verify: Have a 3–4 turn conversation. Confirm each AI response is in Chinese, 1–2 sentences, warm and reactive. Refresh and confirm all messages persist. Continue until 微光 ends the conversation naturally and the closing line appears.

- [x] **7. Conversation ending + LoadingText**
  Spec ref: `spec.md > Ending Detection Logic`, `spec.md > Frontend > LoadingText`
  What to build: After the closing transition line appears (from step 6), set `isDiaryGenerating: true` and render `LoadingText.jsx` in the chat thread. `LoadingText` displays "正在慢慢写下这一段..." with a CSS breathing animation (keyframe: `0%, 100% { opacity: 0.3; } 50% { opacity: 1; }`, ~2s cycle). No spinner, no progress bar. Also implement the 90-second inactivity timer in `ChatScreen`: reset on every user message submission; if it fires, append "人呢，我先记下咯。" and trigger diary generation (same flow as `shouldEnd: true`).
  Acceptance: After `shouldEnd: true` or the inactivity timer fires, "正在慢慢写下这一段..." appears in the chat with a visible breathing/fading animation. The input is disabled during this state.
  Verify: Have a conversation until 微光 ends it. Confirm the loading text appears with the breathing animation — watch it fade in and out a couple of times. Also test the inactivity timer: start a conversation, then wait 90 seconds without typing and confirm "人呢，我先记下咯。" appears followed by the loading text.

- [x] **8. Diary generation + DiaryCard**
  Spec ref: `spec.md > Frontend > DiaryCard`, `spec.md > API Layer > Vercel Serverless Function` (mode: "diary")
  What to build: While `isDiaryGenerating: true`, call `sendMessage(messages, "diary")`. Parse the response `{ date, title, body, observation }`. Create a new message object with `role: "ai"`, `type: "diary"`, `diaryData: { date, title, body, observation }` and append it to `messages[]`. Save to localStorage. Set `isDiaryGenerating: false` (removes LoadingText). Render `DiaryCard.jsx` for any message with `type: "diary"`. Card structure (top to bottom): top spacer → date (small, quiet, format "4月25日") → title (larger) → body (2–3 paragraphs) → observation ("在微光看来，...") → bottom spacer. Styling: background `#F7F7F5`, Noto Serif SC typeface, generous line spacing, muted accent `#C9A4A4` used sparingly, no icons or UI chrome, full-width in chat thread. Below the card: a "保存图片" button (not wired yet — just the button).
  Acceptance: After the loading animation, a beautifully styled diary card appears inline in the chat thread. It contains date, title, 2–3 paragraphs of body in third person, and the "在微光看来，" observation line. The card feels calm and editorial — warm off-white background, literary typeface, spacious. The diary card persists on page refresh.
  Verify: Complete a conversation end-to-end. Confirm the diary card appears after the loading animation. Read the content — does the voice feel like 微光? Does it only reflect what was actually said (no invented details)? Refresh the page and confirm the diary card is still there.

- [x] **9. DiaryCardExpanded**
  Spec ref: `spec.md > Frontend > DiaryCardExpanded`
  What to build: Add `expandedCard` state to `ChatScreen` (null or a diaryData object). When a `DiaryCard` is tapped/clicked, set `expandedCard` to that card's diaryData. Render `DiaryCardExpanded.jsx` as a fixed-position overlay: semi-transparent black background covering the full screen, the diary card centered and enlarged. Same content as the inline card. Tapping outside the card (on the dark overlay) dismisses it (sets `expandedCard` to null). "保存图片" button also present in the expanded state. The transition should feel like "entering a quiet moment" — not a jarring popup.
  Acceptance: Tapping any diary card in the chat darkens the screen and shows an enlarged version of the card. Tapping outside the card returns to the chat. The reading state feels calm and immersive, not like a dialog box.
  Verify: Tap the diary card. Confirm the overlay appears with darkened background and enlarged card. Read the content in the expanded state. Tap outside the card and confirm it dismisses cleanly.

- [x] **10. ExportCard + save as photo**
  Spec ref: `spec.md > Image Export`, `spec.md > Frontend > ExportCard`
  What to build: Build `ExportCard.jsx` — a visually identical copy of the diary card, rendered off-screen (positioned outside the viewport using CSS: `position: absolute; left: -9999px`). Fixed width 390px. Background `#F7F7F5`. Same content: date, title, body, observation. 微光 logo (`public/logo.png`) in the lower right corner — light in color, visually subtle. Wire the "保存图片" button in both `DiaryCard` and `DiaryCardExpanded`: on click, call `html2canvas(exportCardRef.current)` to capture the off-screen ExportCard as a canvas, convert to PNG data URL via `canvas.toDataURL("image/png")`, create an `<a>` element with `download="微光日记.png"` and `href=dataUrl`, programmatically click it to trigger browser download. Add `html2canvas` to dependencies: `npm install html2canvas`.
  Acceptance: Tapping "保存图片" downloads a clean PNG file named "微光日记.png". The downloaded image shows the diary card on a warm off-white background with the subtle 微光 logo, with no surrounding chat UI visible in the image.
  Verify: Tap "保存图片". Confirm a file downloads (check the downloads folder). Open the PNG and confirm it looks like a clean, standalone diary card — warm background, correct content, subtle logo. The surrounding chat UI should not be visible in the image.

- [ ] **11. Submit your project to Devpost**
  Spec ref: `prd.md > What We're Building` (the core submission story)
  What to build: First, set up the GitHub repo: initialize git in the project folder (`git init`), create a new repo on github.com, add the remote, commit all files, and push to main. Make sure `.env` is in `.gitignore` and NOT pushed. Then connect the GitHub repo to Vercel: log in to vercel.com, import the repo, set `ANTHROPIC_API_KEY` in Vercel's Environment Variables (Project Settings → Environment Variables), and deploy. Confirm the deployed URL works. Then go to the Devpost hackathon page and fill in the submission: project name (微光 / Wēi Guāng), tagline ("A quiet record written by someone who noticed you"), project story using the description from our conversation (young people in China, anxiety, wanting to be seen and heard, low-pressure companion that listens and writes a diary in its own voice), "built with" tags (React, Vite, Claude API, Vercel, localStorage, html2canvas), screenshots (chat mid-conversation, diary card in thread, expanded reading state), link to the GitHub repo, and the deployed Vercel URL. Upload docs/ folder artifacts as supplemental materials if the platform allows.
  Acceptance: Submission is live on Devpost with project name, tagline, description, built-with tags, at least 3 screenshots, and both the repo link and deployed URL. All required fields complete.
  Verify: Open your Devpost submission page and confirm the green "Submitted" badge appears. Read the project description aloud — would someone who knows nothing about 微光 understand what it does and why it matters?
