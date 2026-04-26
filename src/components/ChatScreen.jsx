import { useState, useEffect, useRef, useCallback } from "react";
import html2canvas from "html2canvas";
import {
  loadData,
  saveMessages,
  saveUserName,
  updateSessionDate,
  isNewDay,
} from "../lib/storage";
import { sendMessage } from "../lib/claude";
import MessageBubble from "./MessageBubble";
import LoadingText from "./LoadingText";
import DiaryCard from "./DiaryCard";
import DiaryCardExpanded from "./DiaryCardExpanded";
import ExportCard from "./ExportCard";

function buildGreeting(isFirstEver) {
  if (isFirstEver) return "嗨，我是微光。今天过得怎么样？";
  const hour = new Date().getHours();
  if (Math.random() < 0.2) {
    if (hour < 10) return "早啊，今天感觉怎么样？";
    if (hour >= 21) return "嗨，今天快结束了，过得怎么样？";
  }
  return "嗨，今天过得怎么样？";
}

export default function ChatScreen() {
  const [hasPastMessages] = useState(() => loadData().messages.length > 0);
  const [messages, setMessages] = useState(() => loadData().messages);
  const [userName, setUserName] = useState(() => loadData().userName);
  const [isLoading, setIsLoading] = useState(false);
  const [isDiaryGenerating, setIsDiaryGenerating] = useState(false);
  const [expandedCard, setExpandedCard] = useState(null);
  const [exportData, setExportData] = useState(null);
  const [input, setInput] = useState("");
  const bottomRef = useRef(null);
  const inactivityTimerRef = useRef(null);
  const exportRef = useRef(null);
  const pendingCapture = useRef(false);

  useEffect(() => {
    if (isNewDay()) {
      const data = loadData();
      const isFirstEver = data.lastSessionDate === null;
      const greeting = buildGreeting(isFirstEver);
      const greetingMsg = {
        id: crypto.randomUUID(),
        role: "ai",
        type: "chat",
        content: greeting,
        timestamp: Date.now(),
      };
      const updated = [...data.messages, greetingMsg];
      setMessages(updated);
      saveMessages(updated);
      updateSessionDate();
    }
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isDiaryGenerating]);

  useEffect(() => {
    return () => clearTimeout(inactivityTimerRef.current);
  }, []);

  useEffect(() => {
    if (pendingCapture.current && exportRef.current && exportData) {
      pendingCapture.current = false;
      html2canvas(exportRef.current, { useCORS: true, scale: 2 }).then((canvas) => {
        const dataUrl = canvas.toDataURL("image/png");
        const a = document.createElement("a");
        a.download = "微光日记.png";
        a.href = dataUrl;
        a.click();
      });
    }
  }, [exportData]);

  const handleSave = useCallback((diaryData) => {
    setExportData(diaryData);
    pendingCapture.current = true;
  }, []);

  const triggerDiaryGeneration = useCallback(async (currentMessages, currentUserName) => {
    setIsDiaryGenerating(true);
    setMessages(currentMessages);
    saveMessages(currentMessages);

    try {
      const conversationMessages = toApiMessages(currentMessages);
      const lastMsg = conversationMessages[conversationMessages.length - 1];
      const trimmed = lastMsg?.role === "assistant" ? conversationMessages.slice(0, -1) : conversationMessages;
      const apiMessages = [...trimmed, { role: "user", content: "好，请按格式写今天的日记。" }];
      const data = await sendMessage(apiMessages, "diary", currentUserName);
      let parsed;
      try {
        const raw = data.content.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
        parsed = JSON.parse(raw);
      } catch {
        const extract = (field) => {
          const m = data.content.match(new RegExp(`"${field}"\\s*:\\s*"([\\s\\S]*?)"(?=\\s*[,}])`));
          return m ? m[1].replace(/\\n/g, "\n") : null;
        };
        parsed = {
          date: extract("date") || `${new Date().getMonth() + 1}月${new Date().getDate()}日`,
          title: extract("title") || "今天的一段时光",
          body: extract("body") || data.content,
          observation: extract("observation") || null,
        };
      }

      const showObservation = Math.random() < 0.7;
      const diaryMsg = {
        id: crypto.randomUUID(),
        role: "ai",
        type: "diary",
        content: null,
        diaryData: {
          date: parsed.date,
          title: parsed.title,
          body: parsed.body,
          observation: showObservation ? parsed.observation : null,
        },
        timestamp: Date.now(),
      };

      const POST_DIARY_LINES = [
        "还有什么想跟我分享的吗？随时欢迎哦。",
        "今天还有别的吗？我都在。",
        "还有什么没说完的，可以继续聊。",
      ];
      const inviteMsg = {
        id: crypto.randomUUID(),
        role: "ai",
        type: "chat",
        content: POST_DIARY_LINES[Math.floor(Math.random() * POST_DIARY_LINES.length)],
        timestamp: Date.now(),
      };

      const withDiary = [...currentMessages, diaryMsg, inviteMsg];
      setMessages(withDiary);
      saveMessages(withDiary);
    } catch (err) {
      console.error("Diary generation failed:", err);
    } finally {
      setIsDiaryGenerating(false);
    }
  }, []);

  const resetInactivityTimer = useCallback((currentMessages) => {
    clearTimeout(inactivityTimerRef.current);
    inactivityTimerRef.current = setTimeout(() => {
      const inactivityMsg = {
        id: crypto.randomUUID(),
        role: "ai",
        type: "chat",
        content: "嗯，我们可以先停在这儿。\n你之后想继续，或者换个话题也可以。",
        timestamp: Date.now(),
      };
      const updated = [...currentMessages, inactivityMsg];
      setMessages(updated);
      saveMessages(updated);
    }, 180000);
  }, []);

  function toApiMessages(msgs) {
    const lastDiaryIdx = msgs.reduce((acc, m, i) => m.type === "diary" ? i : acc, -1);
    return msgs
      .slice(lastDiaryIdx + 1)
      .filter((m) => m.type === "chat" && m.content && !m.isError)
      .map((m) => ({
        role: m.role === "ai" ? "assistant" : "user",
        content: m.content,
      }));
  }

  function extractName(text) {
    const match = text.match(/叫你(.+?)[啦。]/);
    return match ? match[1].trim() : null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || isLoading || isDiaryGenerating) return;

    const userMsg = {
      id: crypto.randomUUID(),
      role: "user",
      type: "chat",
      content: text,
      timestamp: Date.now(),
    };
    const withUser = [...messages, userMsg];
    setMessages(withUser);
    saveMessages(withUser);
    setInput("");
    setIsLoading(true);
    clearTimeout(inactivityTimerRef.current);

    try {
      const apiMessages = toApiMessages(withUser);
      const data = await sendMessage(apiMessages, "chat", userName);
      console.log("API response:", data);
      let parsed;
      try {
        const raw = data.content.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
        parsed = JSON.parse(raw);
      } catch (parseErr) {
        console.error("JSON parse failed:", parseErr, "raw content:", data.content);
        const raw = data.content.trim();
        const looksLikeEnding = /记下来|记着|先记|先帮你|明白今天|停在这|帮你把/.test(raw);
        parsed = { message: raw || "微光走神了一下，请再说一遍。", shouldEnd: looksLikeEnding };
      }

      const aiMsg = {
        id: crypto.randomUUID(),
        role: "ai",
        type: "chat",
        content: parsed.message,
        timestamp: Date.now(),
      };
      let withAi = [...withUser, aiMsg];

      const detectedName = extractName(parsed.message);
      if (detectedName) {
        saveUserName(detectedName);
        setUserName(detectedName);
      }
      const currentUserName = loadData().userName || userName;

      setIsLoading(false);

      if (parsed.shouldEnd) {
        triggerDiaryGeneration(withUser, currentUserName);
      } else {
        setMessages(withAi);
        saveMessages(withAi);
        resetInactivityTimer(withAi);
      }
    } catch (err) {
      console.error("sendMessage failed:", err);
      const errMsg = {
        id: crypto.randomUUID(),
        role: "ai",
        type: "chat",
        content: "微光走神了一下，请再说一遍。",
        isError: true,
        timestamp: Date.now(),
      };
      const withErr = [...withUser, errMsg];
      setMessages(withErr);
      saveMessages(withErr);
      setIsLoading(false);
    }
  }

  return (
    <>
    <ExportCard ref={exportRef} diaryData={exportData} />
    {expandedCard && (
      <DiaryCardExpanded diaryData={expandedCard} onClose={() => setExpandedCard(null)} onSave={handleSave} />
    )}
    <div className="chat-screen">
      <div className="message-list">
        {hasPastMessages && (
          <p className="past-hint">过去对话往上拉可显示</p>
        )}
        {messages.map((msg) => {
          if (msg.type === "diary") {
            return <DiaryCard key={msg.id} diaryData={msg.diaryData} onClick={() => setExpandedCard(msg.diaryData)} onSave={handleSave} />;
          }
          return (
            <MessageBubble key={msg.id} role={msg.role} content={msg.content} />
          );
        })}
        {isLoading && (
          <MessageBubble role="ai" content="..." />
        )}
        {isDiaryGenerating && <LoadingText />}
        <div ref={bottomRef} />
      </div>
      <form className="input-area" onSubmit={handleSubmit}>
        <input
          className="input-field"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="说点什么..."
          disabled={isLoading || isDiaryGenerating}
          autoFocus
        />
        <button
          type="submit"
          className="send-btn"
          disabled={isLoading || isDiaryGenerating || !input.trim()}
        >
          发送
        </button>
      </form>
    </div>
    </>
  );
}
