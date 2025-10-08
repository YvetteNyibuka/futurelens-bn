import express from "express";
import cors from "cors";
import morgan from "morgan";
import path from "path";

import connectDB from "./config/db";
import indexRouter from "./routes/index";
import requestLogger from "./middleware/requestLogger";
import errorHandler from "./middleware/errorHandler";

connectDB();

const app = express();

// middlewares
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));
app.use(requestLogger);

// static uploads (for development)
const uploadDir = process.env.UPLOAD_DIR || "uploads";
app.use(`/uploads`, express.static(path.join(process.cwd(), uploadDir)));

// routes
app.use("/api", indexRouter);

// health
app.get("/health", (_, res) =>
  res.json({ status: "ok", env: process.env.NODE_ENV || "dev" })
);

// error handler (should be last)
app.use(errorHandler);

export default app;
