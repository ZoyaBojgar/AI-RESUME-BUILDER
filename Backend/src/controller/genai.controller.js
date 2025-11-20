import { generateTextWithModel } from "../services/genai.service.js";

const DEFAULT_MODEL = process.env.GENAI_MODEL || "gemini-1.5-flash";

export const generateText = async (req, res) => {
  try {
    const { prompt, model, temperature, maxOutputTokens } = req.body;
    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({ success: false, message: "`prompt` string is required" });
    }

    const selectedModel = model || DEFAULT_MODEL;
    const result = await generateTextWithModel(selectedModel, prompt, { temperature, maxOutputTokens });
    return res.status(200).json({ success: true, data: result });
  } catch (err) {
    console.error("GenAI generateText error:", err?.response?.data || err.message || err);
    const message = err?.response?.data?.error?.message || err.message || "GenAI error";
    return res.status(500).json({ success: false, message });
  }
};
