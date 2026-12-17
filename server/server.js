import mongoose from "mongoose";
import app from "./app.js";
import config from "./config.js";

const MAX_RETRIES = 20;
const RETRY_DELAY_MS = 2000;

async function connectWithRetry() {
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      await mongoose.connect(config.mongodbUri, {
        serverSelectionTimeoutMS: 5000
      });
      console.log("Connected to MongoDB");
      return;
    } catch (err) {
      console.error(
        `MongoDB connection attempt ${attempt}/${MAX_RETRIES} failed: ${err.message}`
      );
      if (attempt === MAX_RETRIES) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }
}

async function startServer() {
  try {
    await connectWithRetry();
    app.listen(config.port, "0.0.0.0", () => {
      console.log(
        `Study Tracker API listening on 0.0.0.0:${config.port} (${config.nodeEnv})`
      );
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
}

startServer();
