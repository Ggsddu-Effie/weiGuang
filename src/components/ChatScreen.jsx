import { useState, useEffect, useRef } from "react";
import {
  loadData,
  saveMessages,
  updateSessionDate,
  isNewDay,
} from "../lib/storage";
import MessageBubble from "./MessageBubble";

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
  const [input, setInput] = useState("");
  const bottomRef = useRef(null);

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
  }, [messages]);

  function handleSubmit(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    const userMsg = {
      id: crypto.randomUUID(),
      role: "user",
      type: "chat",
      content: text,
      timestamp: Date.now(),
    };
    const updated = [...messages, userMsg];
    setMessages(updated);
    saveMessages(updated);
    setInput("");
  }

  return (
    <div className="chat-screen">
      <div className="message-list">
        {hasPastMessages && (
          <p className="past-hint">过去对话往上拉可显示</p>
        )}
        {messages.map((msg) => {
          if (msg.type === "diary") return null;
          return (
            <MessageBubble key={msg.id} role={msg.role} content={msg.content} />
          );
        })}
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
  );
}
