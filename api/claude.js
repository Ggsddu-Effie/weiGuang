import OpenAI from "openai";
import { CHAT_SYSTEM_PROMPT, DIARY_SYSTEM_PROMPT } from "../src/lib/prompts.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { messages, mode, userName, hour } = req.body;

  if (!messages || !mode) {
    return res.status(400).json({ error: "Missing messages or mode" });
  }

  const client = new OpenAI({
    apiKey: process.env.DEEPSEEK_API_KEY,
    baseURL: "https://api.deepseek.com",
  });

  const timeOfDay =
    hour === undefined ? "" :
    hour < 6 ? "现在是深夜。" :
    hour < 11 ? "现在是上午。" :
    hour < 14 ? "现在是中午。" :
    hour < 18 ? "现在是下午。" :
    hour < 21 ? "现在是傍晚。" :
    "现在是晚上。";

  const basePrompt = (mode === "chat" ? CHAT_SYSTEM_PROMPT : DIARY_SYSTEM_PROMPT) +
    (timeOfDay ? `\n\n[时间] ${timeOfDay}根据这个时间，调整你的语气和措辞，不要假设是夜晚。` : "");
  const systemPrompt = userName
    ? `${basePrompt}\n\n[最重要的规则] 你已经认识这个用户了，Ta的名字是"${userName}"。像老朋友一样，直接自然地用"${userName}"称呼，不需要介绍、询问或确认名字。绝对禁止说"那我就叫你${userName}啦"或任何类似的确认句——你早就知道了，无需再说。`
    : basePrompt;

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
