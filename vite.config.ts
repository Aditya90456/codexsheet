import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import codeReviewHandler from "./api/code-review.js";

const codeReviewDevApi = {
  name: "codexsheet-code-review-dev-api",
  configureServer(server) {
    server.middlewares.use("/api/code-review", (req, res) => {
      const responseAdapter = {
        setHeader(name, value) {
          res.setHeader(name, value);
          return this;
        },
        status(statusCode) {
          res.statusCode = statusCode;
          return this;
        },
        json(body) {
          if (!res.headersSent) res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.end(JSON.stringify(body));
          return this;
        },
      };

      if (req.method !== "POST") {
        void codeReviewHandler(req, responseAdapter);
        return;
      }

      let rawBody = "";
      let bodyTooLarge = false;
      req.setEncoding("utf8");
      req.on("data", (chunk) => {
        rawBody += chunk;
        if (Buffer.byteLength(rawBody, "utf8") > 20_000 && !bodyTooLarge) {
          bodyTooLarge = true;
          res.statusCode = 413;
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.end(JSON.stringify({ error: "Request body is too large." }));
        }
      });
      req.on("end", () => {
        if (bodyTooLarge) return;
        let body;
        try {
          body = JSON.parse(rawBody);
        } catch {
          responseAdapter.status(400).json({ error: "Send a JSON request body." });
          return;
        }
        void Promise.resolve(codeReviewHandler(Object.assign(req, { body }), responseAdapter)).catch((error) => {
          console.error("Local code review API failed.", error);
          if (!res.headersSent) {
            responseAdapter.status(500).json({ error: "The local code review service failed. Check the server logs." });
          }
        });
      });
    });
  },
};

export default defineConfig(({ mode }) => {
  const serverEnv = loadEnv(mode, process.cwd(), "OPENAI_");
  if (!process.env.OPENAI_API_KEY && serverEnv.OPENAI_API_KEY) {
    process.env.OPENAI_API_KEY = serverEnv.OPENAI_API_KEY;
  }
  if (!process.env.OPENAI_CODE_REVIEW_MODEL && serverEnv.OPENAI_CODE_REVIEW_MODEL) {
    process.env.OPENAI_CODE_REVIEW_MODEL = serverEnv.OPENAI_CODE_REVIEW_MODEL;
  }

  return {
    cacheDir: process.env.CODEXSHEET_VITE_CACHE_DIR || "node_modules/.vite",
    plugins: [react(), codeReviewDevApi],
    server: {
      proxy: {
        "/api": {
          target: "http://127.0.0.1:5000",
          changeOrigin: true,
        },
      },
    },
  };
});
