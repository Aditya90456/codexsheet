import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

type Framework = "vite" | "next";
type StackBlitzSdk = {
  embedProject: (element: HTMLElement, project: Record<string, unknown>, options: Record<string, unknown>) => Promise<unknown>;
};

const viteProject = {
  template: "node",
  title: "CodexSheet · Vite React Starter",
  description: "A lightweight Vite and React starter. Edit files and run npm commands in your browser.",
  files: {
    "package.json": JSON.stringify({ name: "codexsheet-vite-starter", private: true, version: "0.0.0", type: "module", scripts: { dev: "vite --host 0.0.0.0", build: "vite build", preview: "vite preview --host 0.0.0.0" }, dependencies: { react: "latest", "react-dom": "latest" }, devDependencies: { "@types/react": "latest", "@types/react-dom": "latest", "@vitejs/plugin-react": "latest", typescript: "latest", vite: "latest" }, stackblitz: { installDependencies: true, startCommand: "npm run dev" } }, null, 2),
    "index.html": "<!doctype html>\n<html lang=\"en\"><head><meta charset=\"UTF-8\"/><meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\"/><title>Vite Starter</title></head><body><div id=\"root\"></div><script type=\"module\" src=\"/src/main.tsx\"></script></body></html>",
    "src/main.tsx": "import React from 'react';\nimport { createRoot } from 'react-dom/client';\nimport App from './App';\nimport './style.css';\n\ncreateRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);",
    "src/App.tsx": "export default function App() {\n  return <main><span>CODEXSHEET · BROWSER IDE</span><h1>Your Vite project is ready.</h1><p>Edit <code>src/App.tsx</code>, then run <code>npm run dev</code> in the terminal.</p><button onClick={() => alert('Your Vite preview is live!')}>Try it</button></main>;\n}",
    "src/style.css": "*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0d111b;color:#edf3ff;font-family:system-ui,sans-serif}main{width:min(720px,calc(100% - 40px));padding:52px;border:1px solid #293348;border-radius:24px;background:#141c2c}span{color:#7aa2ff;font-size:12px;letter-spacing:.15em}h1{font-size:clamp(32px,7vw,60px);line-height:1.04}p{color:#aab6cd;line-height:1.7}code{color:#9dbbff}button{margin-top:12px;padding:12px 18px;border:0;border-radius:10px;background:#4779f5;color:white;font-weight:700;cursor:pointer}",
    "vite.config.ts": "import { defineConfig } from 'vite';\nimport react from '@vitejs/plugin-react';\nexport default defineConfig({ plugins: [react()] });",
    "tsconfig.json": JSON.stringify({ compilerOptions: { target: "ES2020", useDefineForClassFields: true, lib: ["ES2020", "DOM", "DOM.Iterable"], module: "ESNext", skipLibCheck: true, moduleResolution: "Bundler", allowImportingTsExtensions: true, resolveJsonModule: true, isolatedModules: true, noEmit: true, jsx: "react-jsx", strict: true }, include: ["src"] }, null, 2),
  },
};

const nextProject = {
  template: "node",
  title: "CodexSheet · Next.js Starter",
  description: "A lightweight Next.js starter. Edit App Router files and run npm commands in your browser.",
  files: {
    "package.json": JSON.stringify({ name: "codexsheet-next-starter", private: true, scripts: { dev: "next dev --hostname 0.0.0.0", build: "next build", start: "next start --hostname 0.0.0.0" }, dependencies: { next: "latest", react: "latest", "react-dom": "latest" }, devDependencies: { "@types/node": "latest", "@types/react": "latest", typescript: "latest" }, stackblitz: { installDependencies: true, startCommand: "npm run dev" } }, null, 2),
    "app/layout.tsx": "import type { Metadata } from 'next';\nimport './globals.css';\nexport const metadata: Metadata = { title: 'Next.js Starter', description: 'Created in CodexSheet browser editor' };\nexport default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang=\"en\"><body>{children}</body></html>; }",
    "app/page.tsx": "export default function Home() {\n  return <main><span>CODEXSHEET · BROWSER IDE</span><h1>Your Next.js project is ready.</h1><p>Edit <code>app/page.tsx</code>, then run <code>npm run dev</code> in the terminal.</p><button>Start building</button></main>;\n}",
    "app/globals.css": "*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0d111b;color:#edf3ff;font-family:system-ui,sans-serif}main{width:min(720px,calc(100% - 40px));padding:52px;border:1px solid #293348;border-radius:24px;background:#141c2c}span{color:#7aa2ff;font-size:12px;letter-spacing:.15em}h1{font-size:clamp(32px,7vw,60px);line-height:1.04}p{color:#aab6cd;line-height:1.7}code{color:#9dbbff}button{margin-top:12px;padding:12px 18px;border:0;border-radius:10px;background:#4779f5;color:white;font-weight:700}",
    "tsconfig.json": JSON.stringify({ compilerOptions: { target: "ES2017", lib: ["dom", "dom.iterable", "esnext"], allowJs: true, skipLibCheck: true, strict: true, noEmit: true, esModuleInterop: true, module: "esnext", moduleResolution: "bundler", resolveJsonModule: true, isolatedModules: true, jsx: "preserve", incremental: true, plugins: [{ name: "next" }], paths: { "@/*": ["./*"] } }, include: ["next-env.d.ts", ".next/types/**/*.ts", "**/*.ts", "**/*.tsx"], exclude: ["node_modules"] }, null, 2),
    "next-env.d.ts": "/// <reference types=\"next\" />\n/// <reference types=\"next/image-types/global\" />\n\n// NOTE: This file should not be edited",
  },
};

export default function StackBlitzWorkspace({ framework, onClose }: { framework: Framework; onClose: () => void }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState("Starting browser workspace…");

  useEffect(() => {
    let cancelled = false;
    const host = hostRef.current;
    if (!host) return;
    const loadSdk = async (): Promise<StackBlitzSdk> => {
      for (const src of ["https://unpkg.com/@stackblitz/sdk@1/bundles/sdk.m.js", "https://cdn.jsdelivr.net/npm/@stackblitz/sdk@1/bundles/sdk.m.js"]) {
        try {
          const loaded = await import(/* @vite-ignore */ src) as { default?: StackBlitzSdk; embedProject?: StackBlitzSdk["embedProject"] };
          const sdk = loaded.default ?? loaded as StackBlitzSdk;
          if (typeof sdk.embedProject === "function") return sdk;
        } catch { /* try the next supported CDN */ }
      }
      throw new Error("StackBlitz SDK failed on both browser CDNs. Use the Open starter link.");
    };
    void loadSdk().then((sdk) => {
      if (cancelled) return;
      setStatus("Loading npm packages in your browser…");
      return sdk.embedProject(host, framework === "vite" ? viteProject : nextProject, { forceEmbedLayout: true, terminalHeight: 30, openFile: framework === "vite" ? "src/App.tsx" : "app/page.tsx", view: "editor" });
    }).then(() => { if (!cancelled) setStatus("Browser workspace ready · your project runs in StackBlitz."); }).catch((error) => { if (!cancelled) setStatus(error instanceof Error ? error.message : "Could not start the browser workspace."); });
    return () => { cancelled = true; if (host) host.replaceChildren(); };
  }, [framework]);

  const directStarterUrl = framework === "vite" ? "https://vite.new/react-ts" : "https://nextjs.new";
  const sdkFailed = status.startsWith("StackBlitz SDK failed");
  return <div className="live-code-stackblitz-overlay" role="dialog" aria-modal="true" aria-label={`${framework === "vite" ? "Vite" : "Next.js"} browser workspace`}><header><div><strong>{framework === "vite" ? "Vite + React" : "Next.js"}</strong><small>{status} · Fork in StackBlitz to keep your project</small></div><div className="live-code-stackblitz-actions">{sdkFailed && <a href={directStarterUrl} target="_blank" rel="noreferrer">Open starter ↗</a>}<button type="button" onClick={onClose} aria-label="Close browser workspace"><X size={17}/> Close</button></div></header><div className="live-code-stackblitz-frame" ref={hostRef}/></div>;
}
