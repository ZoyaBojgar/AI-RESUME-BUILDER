import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { config } from "dotenv";
import userRouter from "./routes/user.routes.js";
import resumeRouter from "./routes/resume.routes.js";
import genaiRouter from "./routes/genai.routes.js";
import path from "path";

config();
const app = express();

// ---------- Middlewares ----------
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ---------- CORS Configuration ----------
const allowedOrigins = [
  "http://localhost:5173", // your frontend (Vite default)
  process.env.FRONTEND_URL, // e.g. https://zoya-ai.vercel.app
].filter(Boolean); // remove undefined

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true, // allows cookies, headers, etc.
    methods: ["GET", "POST", "PUT", "DELETE"],
  })
);

// ---------- Health Check ----------
app.get("/", (req, res) => {
  res.status(200).json({ message: "✅ API is up and running!" });
});

// ---------- Routes ----------
app.use("/api/users", userRouter);
app.use("/api/resumes", resumeRouter);
app.use("/api/genai", genaiRouter);

// Serve generated PDFs (public folder)
app.use(
  "/resumes",
  express.static(path.join(process.cwd(), "public", "resumes"))
);

// ---------- 404 Handler ----------
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// ---------- Global Error Handler ----------
app.use((err, req, res, next) => {
  console.error("🚨 Error:", err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

export default app;
