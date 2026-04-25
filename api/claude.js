import OpenAI from "openai";
import { CHAT_SYSTEM_PROMPT, DIARY_SYSTEM_PROMPT } from "../src/lib/prompts.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { messages, mode } = req.body;

  if (!messages || !mode) {
    return res.status(400).json({ error: "Missing messages or mode" });
  }

  const client = new OpenAI({
    apiKey: process.env.DEEPSEEK_API_KEY,
    baseURL: "https://api.deepseek.com",
  });

  const systemPrompt = mode === "chat" ? CHAT_SYSTEM_PROMPT : DIARY_SYSTEM_PROMPT;

  try {
    const response = await client.chat.completions.create({
      model: "deepseek-chat",
      max_tokens: mode === "chat" ? 200 : 800,
      messages: [
        { role: "system", content: systemPrompt },
        ...messages,
      ],
    });

    res.json({ content: response.choices[0].message.content });
  } catch (err) {
    console.error("DeepSeek API error:", err.message);
    res.status(500).json({ error: err.message });
  }
}
