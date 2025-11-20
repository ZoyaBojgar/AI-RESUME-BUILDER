import { Router } from "express";
import {
  start,
  createResume,
  getALLResume,
  getResume,
  getResumePublic,
  generateResumePdf,
  updateResume,
  removeResume,
} from "../controller/resume.controller.js";
import { isUserAvailable } from "../middleware/auth.js";

const router = Router();

router.get("/", start);
router.post("/createResume", isUserAvailable, createResume);
router.get("/getAllResume", isUserAvailable, getALLResume);
router.get("/getResume", isUserAvailable, getResume);
// Public endpoint for shareable links (no auth)
router.get("/getResumePublic", getResumePublic);
// Generate PDF for a resume (authenticated)
router.get("/generatePdf", isUserAvailable, generateResumePdf);
router.put("/updateResume", isUserAvailable, updateResume);
router.delete("/removeResume", isUserAvailable, removeResume);

export default router;
