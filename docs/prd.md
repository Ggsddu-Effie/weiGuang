# 微光 (Wēi Guāng) — Product Requirements

## Problem Statement

Young people in China aged 20–26, early in their careers, carry a mild ongoing uncertainty about who they are and what they're good at — but don't want structured self-improvement tools, habit trackers, or anything that feels like therapy. They want something that notices them without analyzing them. Existing journaling apps either require too much effort or feel too clinical. 微光 offers a low-pressure companion: a short, gentle conversation, followed by a diary entry written in the AI's own voice — a quiet record of the moment, written by someone who noticed you.

---

## User Stories

### Epic: Entering the App

- As a first-time user, I want the app to greet me and start talking immediately so that I don't have to figure out what to do.
  - [ ] On first ever open, 微光 says: "嗨，我是微光。今天过得怎么样？"
  - [ ] No onboarding screen, no tutorial, no setup — the conversation is the entry point
  - [ ] The chat interface is visible from the very first moment

- As a returning user opening the app on a new day, I want a fresh greeting so that it feels like a new conversation.
  - [ ] On new-day open, 微光 uses a neutral greeting such as "嗨，今天过得怎么样？" or "嗨，又是新的一天。今天过得怎么样？"
  - [ ] In approximately 20% of new-day opens, 微光 lightly reflects the time of day — e.g. morning: "早啊，今天感觉怎么样？", night: "嗨，今天快结束了，过得怎么样？"
  - [ ] Time-of-day variations must not sound like explicit announcements; tonal shift must be subtle
  - [ ] 80% of greetings are time-neutral

- As a returning user, I want to see a hint that past conversations exist so that I know my history is preserved.
  - [ ] A subtle gray notice appears at the top of the chat: "过去对话往上拉可显示"
  - [ ] Past conversation content is not visible by default — pushed above the fold
  - [ ] Scrolling up reveals full history including past diary cards

### Epic: The Conversation

- As a user, I want the conversation to feel natural and short so that I don't feel pressured to share a lot.
  - [ ] 微光 responds in 1–2 sentences per turn
  - [ ] 微光 reacts rather than analyzes — e.g. "嗯，听起来是比较平稳的一天。" not "看来你今天过得不错"
  - [ ] Responses feel warm and present, like a calm friend at night — not a therapist, not a coach
  - [ ] All conversation is in Chinese

- As a user, I want to be asked my name naturally mid-conversation so that it doesn't feel like a form.
  - [ ] After 2–3 turns, 微光 asks naturally: "对了，我可以怎么称呼你？"
  - [ ] If the user shares a name, 微光 acknowledges simply ("嗯，那我就叫你小林啦。") and immediately continues the existing topic
  - [ ] If the user declines or ignores the question, 微光 says: "那我先叫你'神秘的X'，如果你之后想换，也可以再告诉我。"
  - [ ] The name (or "神秘的X") is saved to local storage and persists across all future sessions
  - [ ] 微光 uses the name naturally in diary entries

- As a user, I want to be able to change my name at any point so that I'm not stuck with an old one.
  - [ ] If the user states a new name mid-conversation ("你可以叫我小红"), 微光 acknowledges simply: "嗯，那我就叫你小红啦。" and immediately continues the existing topic — no over-emphasis
  - [ ] If the user replaces an already-established name ("还是叫我小明吧"), 微光 responds: "好，那我换成叫你小明。" — quiet, no drama
  - [ ] The new name is saved and used in all subsequent diary entries

- As a user who shared very little, I want 微光 to still write something honest so that my entry doesn't feel invented.
  - [ ] If the user gives minimal input (e.g. "还好"), 微光 does NOT interpret or conclude — never says "看来今天过得不错" or similar
  - [ ] 微光 offers one gentle low-effort follow-up: e.g. "今天有哪一小段稍微有些印象？"
  - [ ] If no response follows, 微光 proceeds to generate without waiting further
  - [ ] The minimal diary entry reflects only what was actually shared — no invented details or assumed feelings
  - [ ] Example of a correct minimal entry:
    ```
    平稳的一天
    4月20日
    今天神秘的X提到是"还好的一天"。
    没有特别突出的片段，是一个比较平稳的状态。
    在微光看来，这是一段安静经过的一天。
    ```

### Epic: Ending the Conversation & Generating the Diary

- As a user, I want the conversation to end naturally without me having to decide so that it feels effortless.
  - [ ] 微光 ends when a "complete small moment" is expressed: a specific event + emotional tone + optional small shift
  - [ ] Ending is NOT based on a fixed number of turns
  - [ ] 微光 does NOT ask permission to end — it assumes continuation with gentle statements like: "我先帮你把刚刚这些记下来。" / "我想我有点明白今天的感觉了。" / "那我先帮你记下来。"
  - [ ] The user is never told "the conversation is ending" — it transitions, not terminates
  - [ ] If the user goes inactive, 微光 waits a moment then proceeds: "人呢，我先记下咯。"
  - [ ] Even after transitioning, the user should feel free to keep talking — 微光 never implies the window is closed

- As a user, I want a gentle visual cue while my diary is being written so that the transition feels intentional.
  - [ ] After the closing line, the text "正在慢慢写下这一段..." appears in the chat
  - [ ] The text has a soft breathing animation (fade in/out or pulse effect)
  - [ ] No spinner, no progress bar — just the quiet loading text

### Epic: The Diary Card

- As a user, I want to receive a diary entry written in 微光's own voice so that it feels like a record from a witness, not a summary.
  - [ ] The diary card appears directly in the chat thread as a special styled card, below the conversation that generated it
  - [ ] Card structure (top to bottom):
    - Top spacer
    - Date (format: 4月20日)
    - Title — a short phrase capturing the emotional arc, e.g. "有点紧张，但还是讲完了"
    - Body: 2–3 paragraphs in third person, using the user's name
    - Observation line: begins with "在微光看来，" — 微光 speaking as itself, offering its own quiet perspective
    - Bottom spacer
  - [ ] Tone: warm, observational, slightly poetic but simple — never clinical, never evaluative
  - [ ] 微光 does NOT add invented details or emotions not expressed in the conversation
  - [ ] The observation line is 微光's own gentle view on the moment — not a conclusion, not a judgment

- As a user, I want to tap an old diary card and enter a reading state so that revisiting past entries feels like a keepsake.
  - [ ] Tapping any diary card in the chat history expands it: card enlarges, background darkens (overlay/modal)
  - [ ] The reading state feels like entering a quiet moment — not a popup, not a new page
  - [ ] Tapping outside the card or swiping dismisses the reading state and returns to the chat

### Epic: Saving & Sharing

- As a user, I want to save my diary card as a photo so that I can share it on Xiaohongshu.
  - [ ] A save/download button sits below the diary card in the chat thread
  - [ ] The same save option is available from the expanded reading state
  - [ ] The saved image is a clean export version (not a raw screenshot)
  - [ ] Export card design:
    - Background: warm off-white (~#F7F7F5, Xiaohongshu cover aesthetic)
    - 微光 logo in lower right corner — light in color, visually subtle
    - Same content as in-chat card: date, title, body, observation line
  - [ ] Image is saved to the user's device photo library

### Epic: History & Persistence

- As a user, I want my conversations and diary cards to be there when I reopen the app so that it feels like a continuous relationship.
  - [ ] All conversation messages and diary cards are saved to local storage on the device
  - [ ] Data persists across app close and reopen
  - [ ] No account, no login, no cloud required
  - [ ] Full history is accessible by scrolling up in the chat

---

## What We're Building

A mobile-first web app with a single persistent chat screen. Complete feature set for the 3–4 hour build:

1. **Persistent chat interface** — WeChat-style layout, Chinese language, all messages and diary cards in one scrollable thread
2. **Conversation AI** — short reactive exchanges (1–2 sentences), never interprets or concludes, name ask mid-conversation
3. **Name handling** — natural ask, "神秘的X" fallback, quiet name-change support, persists in local storage
4. **Time-of-day greeting variation** — 80% neutral, 20% light time reflection (morning/night), no explicit announcements
5. **New session behavior** — past content pushed up, gray hint "过去对话往上拉可显示", fresh greeting each new day
6. **Conversation ending logic** — AI detects "complete small moment," transitions without asking permission, handles inactive users
7. **Minimal input handling** — one gentle follow-up, then minimal honest entry if still no response
8. **Loading animation** — "正在慢慢写下这一段..." with soft breathing text effect
9. **Diary card generation** — third-person, warm, observational; appears as styled card in chat thread
10. **Diary card structure** — date, title, body (2–3 paragraphs), observation line ("在微光看来，")
11. **Expanded reading state** — tap diary card to enter darkened overlay reading mode
12. **Save as photo** — export card with warm background (~#F7F7F5), subtle 微光 logo lower right, saved to device

---

## What We'd Add With More Time

- **Callbacks to past entries** — 微光 gently referencing something from a previous session, e.g. "上次你说工作有点累，这两天好些了吗？"
- **Entry-only browsing view** — scroll through just the diary cards without the conversation in between
- **Wider greeting variation** — seasonal or weather-aware opening lines beyond time of day
- **Weekly/monthly soft summary** — notification-triggered, on-demand only, never AI-initiated during chat
- **Xiaohongshu share card polish** — optimized aspect ratios, optional quote highlight for maximum shareability

---

## Non-Goals

- **No backend or user account** — MVP runs entirely on local device storage. No login, no cloud sync, no server.
- **No diary regeneration** — each entry is a captured moment, not something to optimize or perfect. Intentional design decision: we do not want the diary to feel AI-generated or editable.
- **No therapeutic or CBT frameworks** — 微光 is not a mental health tool. No mood tracking, no structured reflection prompts, no reframing exercises.
- **No resume, career, or strengths tracking** — a different product with a different philosophy.
- **No English language support** — the product, AI responses, and diary entries are all in Chinese.
- **No photo or media upload** — text-only conversations for MVP.

---

## Open Questions

- **Diary generation prompt** — the voice of 微光 in the diary (third-person, warm, observational, "在微光看来，" closing) needs careful prompt engineering. This is the heart of the product and should be tested before /build, not during. *(Resolve before /spec.)*
- **Conversation system prompt** — the 1–2 sentence reactive style, name-ask timing, and ending detection all need to be encoded. How much can the AI self-detect vs. needing rule-based triggers? *(Can explore during /build.)*
- **Local storage schema** — the structure for storing conversation history, diary cards, user name, and session date needs to be defined. *(Resolve before /spec.)*
- **Export image generation** — saving the diary card as a styled image (not just a screenshot) requires a specific technical approach on mobile web. *(Resolve before /spec.)*
