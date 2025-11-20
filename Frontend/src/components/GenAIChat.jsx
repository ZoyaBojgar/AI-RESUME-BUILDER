import React, { useState } from "react";
import { generateText, generateTextSdk } from "@/Services/AiProxy";

export default function GenAIChat() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      // Try SDK route first (server will try SDK and fall back to REST if needed)
      let resp;
      try {
        resp = await generateTextSdk(prompt, { temperature: 0.7, maxOutputTokens: 300 });
      } catch (sdkErr) {
        // fallback to REST route if SDK route fails
        console.warn("SDK route failed, falling back to REST:", sdkErr?.message || sdkErr);
        resp = await generateText(prompt, { temperature: 0.7, maxOutputTokens: 300 });
      }
      setAnswer(JSON.stringify(resp.data || resp, null, 2));
    } catch (err) {
      console.error(err);
      setAnswer(err?.message || "Error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={6} />
        <button type="submit" disabled={loading || !prompt}>Send</button>
      </form>
      <pre>{answer}</pre>
    </div>
  );
}
