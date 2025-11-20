// src/index.js
import app from "./app.js";
import { connectDB } from "./db/index.js"; // add closeDB() in your db module
import { config } from "dotenv";
import getPort from "get-port";
config();

const PREFERRED = Number(process.env.PORT) || 5001;

async function start() {
  try {
    await connectDB();
    console.log("✅ MongoDB Connected Successfully");

    // Find a free port, preferring PREFERRED
    const port = await getPort({ port: PREFERRED });
    if (port !== PREFERRED) {
      console.warn(`⚠️  Port ${PREFERRED} in use. Selected free port ${port}.`);
    }

    const server = app.listen(port, () => {
      console.log(`🚀 Server running on http://localhost:${port}`);
    });

    // Graceful shutdown — important for nodemon restarts
    const shutdown = async (signal) => {
      console.log(`\n${signal} received. Shutting down…`);
      server.close(async (err) => {
        if (err) {
          console.error("Server close error:", err);
          process.exit(1);
        }
        try {
          await closeDB?.();
        } catch (e) {
          // ignore if not implemented
        }
        process.exit(0);
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (err) {
    console.error("❌ Startup error:", err);
    process.exit(1);
  }
}

start();
