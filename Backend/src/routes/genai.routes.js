import { Router } from "express";
import { generateText } from "../controller/genai.controller.js";

const router = Router();

// POST /api/genai/generate
router.post("/generate", generateText);
// SDK-based generation route (attempts to use installed SDK)
import { generateTextSdk } from "../controller/genai.sdk.controller.js";
router.post("/generateSdk", generateTextSdk);

export default router;
