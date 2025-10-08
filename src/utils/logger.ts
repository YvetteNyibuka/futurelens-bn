const isProd = process.env.NODE_ENV === "production";

const logger = {
  info: (...args: unknown[]) => {
    if (!isProd) console.log("[INFO]", ...args);
  },
  warn: (...args: unknown[]) => {
    if (!isProd) console.warn("[WARN]", ...args);
  },
  error: (...args: unknown[]) => {
    console.error("[ERROR]", ...args);
  },
};

export default logger;
