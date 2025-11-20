import axios from "axios";

const GENAI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

function getApiKey() {
  const key = process.env.GENAI_API_KEY || process.env.GENERATIVE_API_KEY || process.env.VITE_GEMINI_API_KEY;
  if (!key) throw new Error("Missing GENAI API key in environment (GENAI_API_KEY)");
  return key;
}

export async function generateTextWithModel(model, prompt, opts = {}) {
  const apiKey = getApiKey();
  const url = `${GENAI_BASE}/${model}:generateText?key=${apiKey}`;
  const body = {
    prompt: { text: prompt },
    temperature: opts.temperature ?? 0.7,
    maxOutputTokens: opts.maxOutputTokens ?? 512,
  };

  const res = await axios.post(url, body, {
    headers: { "Content-Type": "application/json" },
    timeout: 20000,
  });
  return res.data;
}
