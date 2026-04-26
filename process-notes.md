# Process Notes

## /scope

**How the idea evolved:**
Yunzhi arrived with four ideas (book outline generator, resume organizer, career direction tool, and a new strengths-identification tool). The strengths tool emerged as a new idea she'd been thinking about since onboarding — rooted in personal pain: lack of confidence, poor memory, trouble recognizing her own value. Through conversation, the strengths tool evolved into something more intimate: an AI companion that has gentle nightly conversations and writes diary entries about the user in its own voice. The resume integration was the first thing cut. The product found its soul in a single sentence Yunzhi wrote: "A quiet record written by someone who noticed you."

**Name:** 微光 (Wēi Guāng) — "faint light." Chosen over English options (Noticed, Murmur) because it feels native to the target audience and Xiaohongshu culture.

**Pushback received:**
- Pushed on the weekly/monthly summaries creating pressure → she reconsidered and reframed them as notification-triggered and on-demand, not AI-initiated during chat
- Pushed on scope for 3-4 hours → she cut confidently: resume integration, two chat modes, photo capture, strengths tracking, weekly bulletins
- Pushed on who the user is beyond herself → produced a sharp, specific persona (young Chinese 20-26, early career, mild uncertainty, low-pressure preference)

**References that resonated:**
- Rosebud: CBT framework noted as future inspiration, not current scope
- Reflection.app: visual design reference, especially weekly reports
- Xiaohongshu: the sharpest reference — shaped both the design goal AND surfaced a distribution insight (shareable cards = organic growth)
- Life Note: interesting but too deep/therapist-like for 微光's positioning

**Deepening rounds:** One deepening round covering visual aesthetics and product name. The aesthetic round produced the Xiaohongshu insight (design goal = distribution mechanism). The naming round landed immediately on 微光.

**Active shaping:** Yunzhi drove the direction almost entirely. She arrived with the "close friend before bed" framing unprompted. She defined the two-phase structure (conversation + diary generation). She articulated the AI-as-narrator idea. She wrote the product's soul sentence. She cut features decisively. She brought the Xiaohongshu sharing angle. The coach's role was mostly drawing out and sharpening what was already there.

## /prd

**What expanded vs. scope doc:**
The scope described "two screens: chat + diary card." The PRD fundamentally changed this: the diary card is embedded in the chat thread (WeChat-style), not a separate screen. This was Yunzhi's idea and it's a stronger product — it makes the diary feel like a natural part of the conversation rather than a destination you navigate to. Persistent history across sessions was also added (local storage), shifting from "session state is fine" to a continuous relationship model.

**"What if" moments that surprised her:**
- What happens if the user never gives a name? → Produced the "神秘的X" concept unprompted, with warm copy to match
- What happens if the user gives minimal input like "还好"? → Generated a complete behavioral spec: no interpretation, one gentle follow-up, minimal honest entry — and provided an example entry
- What happens when the user changes their name mid-conversation? → Handled with a "quiet acknowledgment + immediate topic continuation" rule, and a separate simpler response for replacing an already-established name
- What does the save-as-photo export look like? → Specified the #F7F7F5 background, subtle 微光 logo lower right, Xiaohongshu cover aesthetic deliberately
- Time-of-day greeting variation → Arrived with a precise 80/20 rule and example lines before being asked

**Scope guard moments:**
- Persistent history was flagged as a scope expansion from the original "session state is fine." Yunzhi held firm — it was essential to the "AI friend" feeling. Kept in.
- No scope creep concerns beyond that. She was disciplined throughout.

**Strong product philosophy decisions:**
- No regeneration of diary entries — intentional, not a constraint. "We don't want the diary to feel AI-written." This is a design principle that belongs in the PRD and should be preserved in /spec and /build.
- No permission-asking to end the conversation — the AI assumes continuation. The user should feel "I didn't have to decide anything, but something meaningful was still captured."
- The observation line ("在微光看来，") is 微光 speaking as itself — not a narrator, not a summarizer. 微光 has its own perspective. This is the product's emotional core.

**Deepening rounds:** One deepening round. Yunzhi answered the round's questions before they were formally posed — she arrived with the time-of-day greeting variation fully spec'd (80/20 rule, example lines), the name-change mid-conversation behavior, and the language confirmation. The deepening round was effectively pre-empted by her own thoroughness.

**Active shaping:** Yunzhi drove every major decision. The conversation ending logic was the most detailed contribution — she arrived with a structured behavioral spec (complete small moment definition, transition phrases, inactive user handling, style rules) that would not have been prompted. The diary card embedded-in-chat idea was her own. The no-regeneration principle was stated as a conviction, not a tradeoff. She is thinking like a product designer, not a feature list maker.

## /onboard

**Technical experience:** Near fresh start. Python at university, mostly forgotten. No AI coding tool experience. Has the mental scaffolding for code but needs to rebuild from the ground up.

**Learning goals:** Build apps, work with AI effectively, get comfortable with code again.

**Creative sensibility:** Three unsolicited app ideas — all practical, all rooted in personal frustration. Book outline generator, resume organizer, career direction tool. Strong signal: builds things to solve her own problems.

**Prior SDD experience:** More than she realized. Detailed trip planning in spreadsheets, promotional activity plans with background/goals/steps/outcomes. Has never been the dev planner (task-follower role), but the planning instinct is clearly there. Good frame for /reflect: SDD is the same pattern, applied to software.

**Energy and engagement:** Thoughtful, reflective, gives detailed answers when asked to expand. Came with genuine curiosity and three concrete ideas already formed — high engagement signal.

## /spec

**Technical decisions made:**
- Stack: React + Vite (frontend), plain CSS, Vercel (hosting + serverless), Claude API (`claude-sonnet-4-6`), localStorage, html2canvas for export
- API key security: Vercel serverless function proxy — key never touches the browser
- Ending detection: Claude returns JSON `{ message, shouldEnd }` in chat mode; `shouldEnd: true` triggers diary generation. Inactivity timer (90s) as a secondary trigger.
- China accessibility: Acknowledged as a real limitation. Claude API and Vercel are inaccessible from mainland China without VPN. Path A chosen — build for hackathon demo, note in submission that production would need China-compatible AI backend. Learner made this call quickly and pragmatically.
- No backend, no account — localStorage only. Philosophically correct for 微光.

**What learner was confident about vs. uncertain:**
- Confident: the product vision, the UI structure (one scrollable chat thread), the decision to go Path A on China.
- Asked about: ending detection logic (didn't know how to implement it technically — explained JSON flag approach, she understood immediately). Also asked about China accessibility — a sharp, practically important question.

**Stack choices and why:**
- React + Vite: simplest modern web stack for a deployed app; Vercel integration is zero-config
- Plain CSS: scope doc was right — design is typographic, no component library needed
- localStorage: philosophically right (intimate, personal, no server) and simplest to build
- html2canvas: only viable option for "save as photo" on mobile web without a backend

**Deepening rounds:** Zero formal rounds. Learner chose to proceed after understanding ending detection logic. The PRD was thorough enough that mandatory questions covered the architecture well. One spontaneous question from the learner (China accessibility) surfaced a real architectural issue — this is the most important thing that came out of /spec, and it would have caused problems during /build if unaddressed.

**Active shaping:** Learner was receptive and followed the coach's lead on technical choices — appropriate given her near-beginner experience. She made one independent decision (Path A on China) and asked one sharp technical question (China + Claude API). The system prompts in prompts.js are first drafts; she did not push back on them, but they need testing before /build starts.

## /checklist

**Sequencing decisions:**
Yunzhi's instinct was to start with the system prompts ("it seems like the soul of this project") — a strong product instinct, and correct in terms of importance. Agreed with her reasoning, then introduced the dependency: prompts can't be tested until the API layer works. Sequencing landed on: scaffold → API layer → prompts → storage → UI → conversation → ending logic → diary card → expanded state → export → Devpost. She accepted the logic immediately.

**Methodology preferences:**
- Build mode: Step-by-step (recommended for first-time AI coding agent user; she agreed)
- Comprehension checks: Yes — she wants to learn deeply ("ok let me learn it deeper")
- Verification: Yes — verify after each step before moving on
- Check-in cadence: Learning-driven — more discussion, explain why choices were made
- Git: Commit after each item

**Checklist summary:**
11 items. Estimated build time: 3–5 hours at step-by-step pace (15–30 min per item). She approved the count and sequence with "ok let us go ahead" — no gut-check concerns raised.

**Submission planning:**
Core story she articulated: "Young people in China full of anxiety about their future, lack confidence, want to be heard, seen and affirmed. 微光 listens without putting pressure on them and gives recognition they need." Strong, human, judge-ready. Wow moment identified: the diary card itself, especially the "在微光看来，" line. Screenshots planned: chat mid-conversation, diary card in thread, expanded reading state. Has a GitHub account but no repo yet — repo creation and Vercel deploy are part of step 11.

**Deepening rounds:** Zero deepening rounds. Yunzhi accepted the proposed sequence without questioning item order or suggesting regroupings. She was ready to proceed after the gut-check ("ok let us go ahead"). Given her near-beginner level, this is appropriate — sequencing logic was new territory, and she engaged with it meaningfully during the mandatory questions rather than the deepening rounds.

**Active shaping:** Yunzhi drove the most important sequencing insight (prompts first), which opened the conversation about dependencies. The rest of the build preferences were quick, confident choices. She was decisive throughout — no hedging, no second-guessing. The submission story she articulated was strong and unprompted.

## /build

### Step 10: ExportCard + save as photo

**What was built:** `ExportCard.jsx` built as a `forwardRef` component rendered off-screen (`left: -9999px`) at fixed 390px width. Displays the same diary content (date, title, body, observation) plus a subtle 微光 logo (`export-logo` class, 0.25 opacity) at the bottom. `handleSave` added to ChatScreen — sets `exportData` state and flips a `pendingCapture` ref; a `useEffect` watching `exportData` calls `html2canvas(exportRef.current, { scale: 2 })` then downloads the PNG via a programmatic `<a>` click. `onSave` prop wired into both `DiaryCard` (with `e.stopPropagation()` so tapping save doesn't open the expanded view) and `DiaryCardExpanded`. Build compiles clean.

**Verification:** Pending learner confirmation.

**Issues:** None.

### Step 8: Diary generation + DiaryCard

**What was built:** Extended `triggerDiaryGeneration` in `ChatScreen.jsx` to make the actual diary API call (`sendMessage(apiMessages, "diary")`), parse the `{ date, title, body, observation }` response, create a diary message object, and append it to `messages[]`. `DiaryCard.jsx` built with date, title, body (split on `\n\n`), observation line, and "保存图片" button (not wired yet). ChatScreen render updated to display `DiaryCard` for `type: "diary"` messages. Diary card styles added to `index.css` — warm off-white background, generous line height, muted accent color on observation.

**Verification:** Pending learner confirmation.

**Issues:** None.

### Step 4: localStorage schema

**What was built:** Filled `src/lib/storage.js` with all five functions — `loadData()`, `saveMessages()`, `saveUserName()`, `updateSessionDate()`, `isNewDay()`. All localStorage access routed through this single file using the `"weiGuang"` key.

**Verification:** Learner ran console test and confirmed `loadData()` returned correct structure: message saved, `userName: null`, `lastSessionDate: null`. Checked Application → Local Storage and confirmed `weiGuang` key exists.

**Comprehension check:** Asked why `isNewDay()` calls `loadData()` instead of reading localStorage directly. Answer: "isNewDay() doesn't have access to localStorage" — incorrect. Corrected with explanation that `loadData()` provides safe defaults via try/catch, preventing crashes on first open. Learner connected it to the brand playbook analogy from their background.

**Issues:** None.

### Step 3: System prompts

**What was built:** Filled `src/lib/prompts.js` with `CHAT_SYSTEM_PROMPT` and `DIARY_SYSTEM_PROMPT` exactly as written in the spec. Updated `api/claude.js` to import from `src/lib/prompts.js` instead of defining prompts inline.

**Verification:** Learner clicked the test button 4 times. All responses returned valid JSON `{"message": "...", "shouldEnd": false}`, in Chinese, 1–2 sentences, warm and reactive. Learner independently noticed that each click got a fresh greeting because the test button always sends a single "你好" — correct observation, shows they understand message history will matter in step 6.

**Comprehension check:** Asked why prompts live in a separate file rather than hardcoded in `api/claude.js`. Answer: "Easier to find and edit" — correct. Learner connected it to their own experience with brand guidelines ("keeping them in one document instead of rewriting them into every campaign brief") — strong analogy from their background.

**Issues:** None.

### Step 2: Vercel serverless function + API client

**What was built:** `api/claude.js` — Vercel serverless function using DeepSeek API (switched from Anthropic due to China accessibility; uses `openai` package pointed at `https://api.deepseek.com`). `src/lib/claude.js` — `sendMessage(messages, mode)` that POSTs to `/api/claude`. `vercel.json` added for local dev. Temporary test button added to `App.jsx`. `vercel` installed as dev dependency with `dev:vercel` script.

**API switch note:** Anthropic API is inaccessible from mainland China and learner has Claude Pro (not API access). Switched to DeepSeek (`deepseek-chat` model) — same JSON output format, same system prompts, minimal code change.

**Verification:** Learner confirmed response in console: `{"message": "嗯，你好。今晚的夜色有点安静呢。", "shouldEnd": false}`. Network tab confirmed request body contains only `messages` and `mode` — API key not exposed to browser.

**Issues:** Initial Vercel CLI setup required interactive login and project creation (first-time setup). Warning about "Vercel Claude plugin" — confirmed to be harmless.

### Step 5: ChatScreen + MessageBubble

**What was built:** `ChatScreen.jsx` with full greeting logic (first-ever open vs. new-day, 80/20 time-of-day variant), localStorage load on mount, scrollable message list, "过去对话往上拉可显示" hint, text input that adds user bubbles and persists to localStorage. `MessageBubble.jsx` with left-aligned AI bubbles and right-aligned user bubbles. `index.css` updated with chat layout, bubble, and input styles. `App.jsx` simplified to render ChatScreen directly.

**Verification:** Learner confirmed greeting appeared, user bubbles rendered right-aligned, messages persisted on refresh, and the past-messages hint appeared on re-open.

**Comprehension check:** Asked why the greeting only fires when `isNewDay()` is true rather than on every mount. Answer: "isNewDay() checks if today is different from the last saved session date — so the greeting only fires once per day, not on every page refresh" — correct.

**Issues:** None.

### Step 7: Conversation ending + LoadingText

**What was built:** `LoadingText.jsx` with a CSS breathing animation (`@keyframes breathe`, 2s cycle, opacity 0.3↔1). Rendered in the chat thread when `isDiaryGenerating: true`. Inactivity timer (`useRef`) resets on every user message; wired into `handleSubmit`. `triggerDiaryGeneration` extracted as a shared function used by both `shouldEnd` path and timer path.

**Post-build adjustment:** Learner requested three changes after testing: (1) timer extended from 90s to 3 minutes; (2) inactivity message changed to "嗯，我们可以先停在这儿。\n你之后想继续，或者换个话题也可以。" — softer, open-ended rather than closing; (3) inactivity timer no longer triggers diary generation — conversation can resume naturally. This shifts the timer from a "force-end" mechanism to a gentle pause signal. Strong product instinct from learner.

**Verification:** Both paths tested successfully — conversation end triggers breathing animation with input disabled; inactivity path confirmed working.

**Issues:** None.

### Step 6: Live AI conversation

**What was built:** Wired `sendMessage` into `ChatScreen`. User messages now call the DeepSeek API, parse `{ message, shouldEnd }` JSON, and append AI responses. Error messages are flagged `isError: true` and excluded from API history. Closing transition line appended on `shouldEnd: true`, then `isDiaryGenerating` set to true.

**Issues encountered:** Three debugging rounds — (1) DeepSeek ignoring JSON format → added `response_format: json_object` → caused empty responses → removed it; (2) error messages polluting conversation history → added `isError` flag; (3) plain text responses → strengthened prompt with English CRITICAL INSTRUCTION.

**Prompt tuning:** Two rounds of conversation quality refinement. Original prompt was too repetitive (echoing user's words). Refined to 轻接住+微展开 style. Then further tuned: don't ask a follow-up every turn; only invite details when answer is vague. Ending condition clarified to fire at 4-6 rounds once a concrete moment is shared.

**Verification:** Learner confirmed responses feel much better — 微光 now receives without always interrogating, and ending detection fires correctly.

### Step 1: Project scaffold

**What was built:** Vite + React project scaffolded manually (directory wasn't empty so create-vite was skipped). Full file structure created matching spec exactly: `src/components/` (6 empty component files), `src/lib/` (3 empty lib files), `api/claude.js`, `public/logo.png` (placeholder), `index.html` with Noto Serif SC font link, `index.css` with CSS variables (`--color-bg: #F7F7F5`, `--color-accent: #C9A4A4`) and reset, `App.jsx` rendering placeholder `<div>微光</div>`. Dependencies installed: react, react-dom, vite, @vitejs/plugin-react, html2canvas, @anthropic-ai/sdk. `.env` created with blank key, excluded from git via `.gitignore`. Git initialized and first commit made.

**Verification:** Learner confirmed: white background, text 微光, no console errors, full folder structure present.

**Comprehension check:** Asked why `.env.example` exists alongside `.env`. Answer: "It shows the key name, without the real value" — correct.

**Issues:** Vite scaffolder cancelled due to non-empty directory; files created manually. No functional issues.
