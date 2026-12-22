import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { spawn } from "node:child_process";
import codeReviewHandler from "./api/code-review.js";

const localTerminalDevApi = {
  name: "codexsheet-local-npm-terminal",
  configureServer(server) {
    server.middlewares.use("/__codex/terminal", (req, res) => {
      const host = req.headers.host ?? "";
      const origin = req.headers.origin ?? "";
      let localOrigin = false;
      try {
        const parsed = new URL(origin);
        localOrigin = parsed.protocol === "http:" && parsed.host === host && ["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname);
      } catch { /* reject requests without a matching local browser origin */ }
      if (!localOrigin) {
        res.statusCode = 403;
        res.end(JSON.stringify({ error: "Terminal commands are available only from this local development app." }));
        return;
      }
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      if (req.method !== "POST") {
        res.statusCode = 405;
        res.end(JSON.stringify({ error: "Use POST to run a command." }));
        return;
      }
      let rawBody = "";
      req.setEncoding("utf8");
      req.on("data", (chunk) => {
        rawBody += chunk;
        if (Buffer.byteLength(rawBody, "utf8") > 1024) {
          res.statusCode = 413;
          res.end(JSON.stringify({ error: "Command request is too large." }));
          req.destroy();
        }
      });
      req.on("end", () => {
        if (res.writableEnded) return;
        let command;
        try { command = JSON.parse(rawBody)?.command; } catch { command = null; }
        if (typeof command !== "string") {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: "Enter an npm command." }));
          return;
        }
        const normalized = command.trim().replace(/\s+/g, " ");
        if (normalized === "npm run dev") {
          res.end(JSON.stringify({ code: 0, output: "Vite is already running for this editor. The preview updates when you click Run." }));
          return;
        }
        let args;
        let timeoutMs = 60_000;
        if (normalized === "npm --version") args = ["--version"];
        else if (normalized === "npm run") args = ["run"];
        else if (normalized === "npm install") { args = ["install"]; timeoutMs = 120_000; }
        else if (normalized === "npm run build") args = ["run", "build"];
        else {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: "Supported commands: npm --version, npm run, npm install, npm run dev, npm run build." }));
          return;
        }
        const child = spawn(process.platform === "win32" ? "npm.cmd" : "npm", args, {
          cwd: process.cwd(),
          shell: process.platform === "win32",
          windowsHide: true,
          env: { ...process.env, CI: "true", FORCE_COLOR: "0" },
        });
        let output = "";
        let timedOut = false;
        const append = (chunk) => { output = (output + chunk.toString()).slice(-24_000); };
        child.stdout.on("data", append);
        child.stderr.on("data", append);
        const timer = setTimeout(() => { timedOut = true; child.kill(); }, timeoutMs);
        child.on("error", (error) => {
          clearTimeout(timer);
          if (!res.writableEnded) { res.statusCode = 500; res.end(JSON.stringify({ code: 1, output: error.message })); }
        });
        child.on("close", (code) => {
          clearTimeout(timer);
          if (!res.writableEnded) res.end(JSON.stringify({ code: timedOut ? 124 : code ?? 1, output: `${output}${timedOut ? "\nCommand timed out." : ""}` }));
        });
      });
    });
  },
};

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
    plugins: [react(), codeReviewDevApi, localTerminalDevApi],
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
