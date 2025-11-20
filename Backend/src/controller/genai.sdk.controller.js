import { generateTextWithModel } from "../services/genai.service.js";

let sdkClient = null;
(async () => {
  try {
    const mod = await import("@google/generative-ai");
    const GoogleGenerativeAI = mod.GoogleGenerativeAI || mod.default || mod;
    const key = process.env.GENAI_API_KEY || process.env.GENERATIVE_API_KEY || process.env.VITE_GEMINI_API_KEY;
    if (!key) {
      console.warn("GENAI SDK available but no API key found in environment (GENAI_API_KEY)");
      sdkClient = null;
      return;
    }
    if (typeof GoogleGenerativeAI === "function") {
      // Try initializing with options first, then fallback to passing key directly
      try {
        sdkClient = new GoogleGenerativeAI({ apiKey: key });
      } catch (e) {
        try {
          sdkClient = new GoogleGenerativeAI(key);
        } catch (err) {
          console.warn("Failed to initialize GoogleGenerativeAI SDK:", err?.message || err);
          sdkClient = null;
        }
      }
    }
  } catch (e) {
    // SDK not installed or failed to init — we'll fallback to REST
    sdkClient = null;
  }
})();

export const generateTextSdk = async (req, res) => {
  try {
    const { prompt, model, temperature, maxOutputTokens } = req.body;
    if (!prompt) return res.status(400).json({ success: false, message: "prompt is required" });
    const modelName = model || process.env.GENAI_MODEL || "gemini-1.5-flash";

    // If SDK available, try using it
    if (sdkClient) {
      try {
        const modelClient = sdkClient.getGenerativeModel({ model: modelName });
        // attempt to use a text-generation method if available
        if (modelClient.generateText) {
          const out = await modelClient.generateText({ prompt: { text: prompt }, temperature, maxOutputTokens });
          return res.status(200).json({ success: true, data: out });
        }
        // chat-style fallback
        if (modelClient.startChat) {
          const chat = modelClient.startChat({ history: [] });
          const gen = await chat.generate({ input: prompt, temperature, maxOutputTokens });
          return res.status(200).json({ success: true, data: gen });
        }
      } catch (sdkErr) {
        console.error("SDK call failed, falling back to REST:", sdkErr?.message || sdkErr);
        // fallthrough to REST below
      }
    }

    // Fallback: use REST implementation
    const out = await generateTextWithModel(modelName, prompt, { temperature, maxOutputTokens });
    return res.status(200).json({ success: true, data: out });
  } catch (err) {
    console.error("generateTextSdk error:", err?.response?.data || err.message || err);
    return res.status(500).json({ success: false, message: err?.message || "Error generating text" });
  }
};
