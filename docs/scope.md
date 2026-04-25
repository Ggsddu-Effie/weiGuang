# 微光 (Wēi Guāng)

## Idea
A low-pressure AI companion that has a short, gentle nightly conversation with you — then quietly writes a diary entry about you, in its own voice, for you to read later.

## Who It's For
Young people in China aged 20–26, transitioning from university to early career. They feel a mild, ongoing uncertainty about what they're good at, what they enjoy, and what they should do next. They want self-understanding but don't want heavy structure, discipline, or being told what to do. They find it hard to maintain habits like journaling. They're not in crisis — they just want a comfortable, gradual way to make sense of themselves.

**Core unmet need:** Something that notices them without analyzing them. Low pressure, no strict consistency required, no expectations.

## Inspiration & References
- [Rosebud](https://www.rosebud.app/) — Conversational AI journaling companion. Useful reference for the chat interaction model, though 微光 is warmer and less clinical (no therapy frameworks).
- [Reflection.app](https://www.reflection.app/) — Clean, minimal design with beautiful weekly/monthly reports. Strong visual reference for the diary card aesthetic.
- [Life Note](https://blog.mylifenote.ai/) — Interesting for the external-perspective AI voice concept, though too deep and therapist-like for 微光's positioning.
- **Xiaohongshu (Little Red Book)** — The target aesthetic for the diary card. Not a reference app, but a cultural reference: the card should look native enough to Xiaohongshu that users want to screenshot and share it. This is both a design goal and a distribution mechanism.

**Design energy:**
- Mobile-first, full-bleed card layout
- Warm off-white or light cream background (not pure white)
- One literary typeface, large and spacious with generous line spacing
- One muted accent color used very sparingly (dusty rose, sage green, or warm caramel)
- Date sits small and quiet at the top
- No icons, no UI chrome during reading — just the entry breathing on the page
- Feel: calm, editorial, slightly poetic. Screenshot-worthy without trying to be.

## Goals
- Build something that feels genuinely different from existing journaling apps — not a productivity tool, not therapy, not a habit tracker
- Create the "a quiet record written by someone who noticed you" feeling
- Design a diary card beautiful enough that users want to share it on Xiaohongshu
- Practice the full SDD → build loop: scope → PRD → spec → checklist → ship

## What "Done" Looks Like
A working mobile-first web app with two screens:

1. **Chat screen** — A short, gentle conversation (2–4 turns). The AI responds in 1–2 sentences, reacts rather than asks, and never feels like a coach or therapist. Tone: a calm friend at night. Examples: "Sounds like a long day." / "Hmm… and then?" / "I see."

2. **Diary card screen** — After the conversation ends, the AI generates a diary entry written in its own voice, mostly in third person, with very subtle first-person presence. Light, observational, slightly poetic but simple. Ends with a soft non-judgmental reflection. The card is polished, warm, and Xiaohongshu-ready.

The experience should leave the user feeling: *understood, but not analyzed. Seen, but not judged.*

## What's Explicitly Cut
- **Resume integration** — a natural extension someday, but a different product
- **Two chat modes** (upload/proactive mode) — the conversational mode is the core; upload adds complexity without adding the core feeling
- **Photo capture** — nice-to-have, adds friction to the conversation phase
- **Strengths tracking dashboard** — belongs in a later version once enough diary entries accumulate
- **Weekly/monthly newspaper-style bulletin** — a strong v2 feature, but not the MVP
- **CBT / therapeutic frameworks** — out of scope by philosophy, not just by time; 微光 is not a mental health tool

## Loose Implementation Notes
- Frontend: mobile-first web app (React or simple HTML/CSS)
- AI: Claude API for both the conversation phase and the diary generation
- Two prompts needed: one for the chat persona (gentle, reactive, 1–2 sentence responses, 2–4 turns then transition), one for diary generation (third-person, warm, observational, poetic but simple)
- The diary generation prompt is the product's heart — get the voice right and the whole thing works
- Diary card styling: CSS-first, no heavy UI library needed — the design is typographic and spacious, not component-heavy
- No backend/auth needed for MVP — session state is fine
