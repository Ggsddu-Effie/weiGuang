import { sendMessage } from "./lib/claude.js";

export default function App() {
  const handleTest = async () => {
    console.log("Sending test message to 微光...");
    try {
      const result = await sendMessage(
        [{ role: "user", content: "你好" }],
        "chat"
      );
      console.log("Response from Claude:", result);
    } catch (err) {
      console.error("Error:", err);
    }
  };

  return (
    <div>
      <div>微光</div>
      <button onClick={handleTest}>Test API</button>
    </div>
  );
}
