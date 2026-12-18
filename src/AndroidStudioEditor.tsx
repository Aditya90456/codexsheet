import { useEffect, useMemo, useState } from "react";
import Editor, { type OnMount } from "@monaco-editor/react";
import { Check, ChevronDown, Code2, Download, FileCode2, FileText, Folder, Hammer, Menu, Monitor, Play, Save, Smartphone, Terminal, X } from "lucide-react";
import "./android-studio-editor.css";

const starterProject = {
  "settings.gradle.kts": `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "HelloAndroid"
include(":app")
`,
  "build.gradle.kts": `plugins {
    id("com.android.application") version "8.7.3" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
}
`,
  "app/build.gradle.kts": `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.example.helloandroid"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.example.helloandroid"
        minSdk = 23
        targetSdk = 35
        versionCode = 1
        versionName = "1.0"
    }
}
`,
  "app/src/main/AndroidManifest.xml": `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application
        android:theme="@style/AppTheme"
        android:label="Hello Android"
        android:allowBackup="true">
        <activity
            android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`,
  "app/src/main/res/values/styles.xml": `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="AppTheme" parent="@android:style/Theme.Material.Light.NoActionBar">
        <item name="android:fontFamily">sans</item>
        <item name="android:colorAccent">@color/brand_primary</item>
        <item name="android:statusBarColor">#F5F2FA</item>
        <item name="android:navigationBarColor">#F5F2FA</item>
        <item name="android:windowLightStatusBar">true</item>
    </style>
</resources>
`,
  "app/src/main/res/values/colors.xml": `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="app_background">#F5F2FA</color>
    <color name="app_text">#1D1B20</color>
    <color name="app_text_muted">#625F67</color>
    <color name="brand_primary">#6750A4</color>
    <color name="brand_on_primary">#FFFFFF</color>
</resources>
`,
  "app/src/main/res/layout/activity_main.xml": `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="vertical"
    android:gravity="center"
    android:padding="24dp"
    android:background="@color/app_background">

    <TextView
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="Hello, Android!"
        android:textSize="28sp"
        android:textStyle="bold"
        android:textColor="@color/app_text" />

    <TextView
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="8dp"
        android:text="Your first app starts here."
        android:textSize="16sp"
        android:textColor="@color/app_text_muted" />

    <Button
        android:id="@+id/greetButton"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="24dp"
        android:text="Say hello"
        android:backgroundTint="@color/brand_primary"
        android:textColor="@color/brand_on_primary" />
</LinearLayout>
`,
  "app/src/main/java/com/example/helloandroid/MainActivity.kt": `package com.example.helloandroid

import android.app.Activity
import android.os.Bundle
import android.widget.Button
import android.widget.Toast

class MainActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        findViewById<Button>(R.id.greetButton).setOnClickListener {
            Toast.makeText(this, "Hello from your app!", Toast.LENGTH_SHORT).show()
        }
    }
}
`,
} as const;

type ProjectPath = keyof typeof starterProject;
type ProjectFiles = Record<ProjectPath, string>;
type WorkspacePanel = "code" | "preview" | "logcat" | "build";
type PreviewView = { tag: string; text: string; hint: string; textSize: number; textColor: string; backgroundColor: string };
const projectPaths = Object.keys(starterProject) as ProjectPath[];
const layoutPath: ProjectPath = "app/src/main/res/layout/activity_main.xml";
const projectStorageKey = "codexsheet-android-studio-project-v1";

function isProjectFiles(value: unknown): value is ProjectFiles {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return projectPaths.every((path) => typeof record[path] === "string");
}

function readPreviewViews(source: string, colorsSource: string): { views: PreviewView[]; error: string; backgroundColor: string } {
  const document = new DOMParser().parseFromString(source, "application/xml");
  if (document.getElementsByTagName("parsererror").length) {
    return { views: [], error: "Layout XML has a syntax error.", backgroundColor: "#f5f2fa" };
  }
  const colorsDocument = new DOMParser().parseFromString(colorsSource, "application/xml");
  if (colorsDocument.getElementsByTagName("parsererror").length) {
    return { views: [], error: "Color resource XML has a syntax error.", backgroundColor: "#f5f2fa" };
  }
  const colors = new Map(Array.from(colorsDocument.getElementsByTagName("color")).map((color) => [
    color.getAttribute("name") ?? "",
    color.textContent?.trim() ?? "",
  ]));
  const resolveColor = (value: string | null, fallback: string) => {
    if (!value) return fallback;
    const resource = value.match(/^@color\/([\w.]+)$/);
    if (resource) return colors.get(resource[1]) || fallback;
    if (/^@android:color\/white$/.test(value)) return "#ffffff";
    if (/^@android:color\/black$/.test(value)) return "#000000";
    return value;
  };
  const backgroundColor = resolveColor(document.documentElement.getAttribute("android:background"), "#f5f2fa");
  const supported = new Set(["TextView", "Button", "EditText", "CheckBox", "Switch", "RadioButton"]);
  const views = Array.from(document.getElementsByTagName("*"))
    .filter((element) => supported.has(element.tagName))
    .map((element) => ({
      tag: element.tagName,
      text: element.getAttribute("android:text") ?? "",
      hint: element.getAttribute("android:hint") ?? "",
      textSize: Number.parseFloat(element.getAttribute("android:textSize") ?? "") || 16,
      textColor: resolveColor(element.getAttribute("android:textColor"), element.tagName === "Button" ? "#ffffff" : "#1d1b20"),
      backgroundColor: resolveColor(element.getAttribute("android:backgroundTint") ?? element.getAttribute("android:background"), element.tagName === "Button" ? "#6750a4" : "transparent"),
    }));
  return { views, error: "", backgroundColor };
}

export default function AndroidStudioEditor() {
  const [files, setFiles] = useState<ProjectFiles>({ ...starterProject });
  const [activeFile, setActiveFile] = useState<ProjectPath>("app/src/main/java/com/example/helloandroid/MainActivity.kt");
  const [panel, setPanel] = useState<WorkspacePanel>("code");
  const [projectOpen, setProjectOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState("Saved on this device");
  const [logMessages, setLogMessages] = useState<string[]>(["No app is running. This workspace edits source files; it does not run an Android emulator."]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(projectStorageKey);
      if (!saved) return;
      const parsed: unknown = JSON.parse(saved);
      if (!isProjectFiles(parsed)) {
        setSaveStatus("Saved project data is invalid");
        return;
      }
      setFiles(parsed);
      setSaveStatus("Project restored");
    } catch {
      setSaveStatus("Could not read saved project");
    }
  }, []);

  const preview = useMemo(() => readPreviewViews(files[layoutPath], files["app/src/main/res/values/colors.xml"]), [files]);
  const activeFileName = activeFile.split("/").pop() ?? activeFile;

  function updateFile(value: string | undefined) {
    const next = { ...files, [activeFile]: value ?? "" };
    setFiles(next);
    try {
      localStorage.setItem(projectStorageKey, JSON.stringify(next));
      setSaveStatus("Saved on this device");
    } catch {
      setSaveStatus("Edited, but could not save");
    }
  }

  function saveProject() {
    try {
      localStorage.setItem(projectStorageKey, JSON.stringify(files));
      setSaveStatus("Project saved on this device");
    } catch {
      setSaveStatus("Could not save project");
    }
  }

  function downloadFile() {
    const blob = new Blob([files[activeFile]], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = activeFileName;
    link.click();
    URL.revokeObjectURL(url);
  }

  const handleMount: OnMount = (_editor, monaco) => {
    monaco.editor.defineTheme("android-studio-mobile", {
      base: "vs-dark",
      inherit: true,
      rules: [
        { token: "comment", foreground: "7f8794", fontStyle: "italic" },
        { token: "keyword", foreground: "cf8bff" },
        { token: "string", foreground: "b5d99c" },
        { token: "number", foreground: "f0b976" },
        { token: "tag", foreground: "7cc8e8" },
        { token: "attribute.name", foreground: "c6a9e8" },
      ],
      colors: {
        "editor.background": "#17191d",
        "editor.foreground": "#d9dce3",
        "editorLineNumber.foreground": "#626873",
        "editorLineNumber.activeForeground": "#aeb4c0",
        "editorCursor.foreground": "#c7a6fa",
        "editor.selectionBackground": "#5c4c7566",
        "editor.lineHighlightBackground": "#ffffff08",
      },
    });
    monaco.editor.setTheme("android-studio-mobile");
  };

  function selectFile(path: ProjectPath) {
    setActiveFile(path);
    setPanel("code");
    setProjectOpen(false);
  }

  function simulatePreviewTap() {
    setLogMessages((current) => [`Preview tap: ${preview.views.find((view) => view.tag === "Button")?.text || "Button"}`, ...current].slice(0, 30));
  }

  function renderDevice() {
    if (preview.error) return <p className="android-studio-preview-error">{preview.error} Fix the layout XML to refresh the preview.</p>;
    if (!preview.views.length) return <p className="android-studio-preview-empty">No supported TextView or Button elements found in activity_main.xml.</p>;
    return (
      <div className="android-studio-device-screen" style={{ backgroundColor: preview.backgroundColor }}>
        <div className="android-studio-statusbar" style={{ backgroundColor: preview.backgroundColor }}><span>9:41</span><span>● ● ▰</span></div>
        <div className="android-studio-device-content">
          {preview.views.map((view, index) => {
            if (view.tag === "Button") {
              return <button type="button" className="android-studio-preview-button" style={{ backgroundColor: view.backgroundColor, color: view.textColor }} key={`${view.tag}-${index}`} onClick={simulatePreviewTap}>{view.text || "Button"}</button>;
            }
            if (view.tag === "EditText") {
              return <input key={`${view.tag}-${index}`} placeholder={view.hint || view.text || "Enter text"} aria-label={view.hint || "App text field"} />;
            }
            return <p key={`${view.tag}-${index}`} className={view.tag === "TextView" && view.textSize > 22 ? "android-studio-preview-title" : ""} style={{ backgroundColor: view.backgroundColor, color: view.textColor, fontSize: `${Math.min(view.textSize, 34)}px` }}>{view.text || view.hint}</p>;
          })}
        </div>
        <div className="android-studio-gesturebar"><i /></div>
      </div>
    );
  }

  return (
    <section className="android-studio-editor">
      <header className="android-studio-topbar">
        <button type="button" className="android-studio-project-toggle" onClick={() => setProjectOpen(true)} aria-label="Open project files"><Menu size={19} /></button>
        <span className="android-studio-mark"><Code2 size={17} /></span>
        <div className="android-studio-project-title"><strong>HelloAndroid</strong><small>Android project</small></div>
        <span className="android-studio-save-status"><i />{saveStatus}</span>
        <button type="button" onClick={downloadFile} title={`Download ${activeFileName}`} aria-label={`Download ${activeFileName}`}><Download size={17} /></button>
        <button type="button" className="android-studio-save-button" onClick={saveProject} title="Save project on this device"><Save size={17} /><span>Save</span></button>
      </header>

      <div className="android-studio-toolbar">
        <div className="android-studio-device-select"><Smartphone size={15} /><span>Pixel 8 API 35</span><ChevronDown size={13} /></div>
        <span className="android-studio-toolbar-divider" />
        <button type="button" className="android-studio-run-button" onClick={() => {
          setPanel("build");
          setLogMessages((current) => ["APK build unavailable in this browser workspace. Download the source files and open them in Android Studio to build.", ...current].slice(0, 30));
        }}><Play size={14} fill="currentColor" /><span>Run</span></button>
        <span className="android-studio-toolbar-note">Source workspace · no APK build</span>
      </div>

      <div className={`android-studio-workbench android-studio-panel-${panel}`}>
        <aside className={`android-studio-project-tree${projectOpen ? " open" : ""}`} aria-label="Project files">
          <div className="android-studio-tree-heading"><span>PROJECT</span><button type="button" onClick={() => setProjectOpen(false)} aria-label="Close project files"><X size={16} /></button></div>
          <div className="android-studio-tree-root"><Folder size={15} /><strong>HelloAndroid</strong></div>
          <div className="android-studio-tree-items">
            {projectPaths.map((path) => {
              const isFolder = path.includes("/");
              const isXml = path.endsWith(".xml");
              return <button type="button" key={path} className={activeFile === path ? "active" : ""} onClick={() => selectFile(path)} title={path}>
                {isFolder ? <span className="android-studio-tree-indent" /> : null}
                {isXml ? <FileText size={14} /> : <FileCode2 size={14} />}
                <span>{path}</span>
              </button>;
            })}
          </div>
          <div className="android-studio-tree-foot"><span>7 project files</span><span>Saved locally</span></div>
        </aside>

        {projectOpen && <button type="button" className="android-studio-tree-backdrop" onClick={() => setProjectOpen(false)} aria-label="Close project drawer" />}

        <main className="android-studio-editor-pane">
          <nav className="android-studio-file-tabs" aria-label="Open source files">
            {projectPaths.map((path) => <button type="button" key={path} className={activeFile === path ? "active" : ""} onClick={() => selectFile(path)} title={path}>
              {path.endsWith(".xml") ? <FileText size={13} /> : <FileCode2 size={13} />}
              <span>{path.split("/").pop()}</span>
            </button>)}
          </nav>
          <div className="android-studio-file-path"><span>{activeFile}</span><small>{activeFile.endsWith(".xml") ? "XML" : activeFile.endsWith(".kt") ? "Kotlin" : activeFile.endsWith(".java") ? "Java" : "Gradle Kotlin DSL"}</small></div>
          {panel === "code" && <div className="android-studio-monaco">
            <Editor
              height="100%"
              language={activeFile.endsWith(".xml") ? "xml" : activeFile.endsWith(".java") ? "java" : "kotlin"}
              value={files[activeFile]}
              onChange={updateFile}
              onMount={handleMount}
              theme="android-studio-mobile"
              options={{ automaticLayout: true, minimap: { enabled: false }, fontFamily: "'DM Mono', Consolas, monospace", fontSize: 13, lineHeight: 21, tabSize: 4, insertSpaces: true, bracketPairColorization: { enabled: true }, scrollBeyondLastLine: false, padding: { top: 14, bottom: 14 }, wordWrap: "on" }}
            />
          </div>}
          {panel === "preview" && <section className="android-studio-mobile-preview"><div className="android-studio-panel-heading"><Smartphone size={15} /> Live layout preview <small>updates as XML changes</small></div>{renderDevice()}</section>}
          {panel === "logcat" && <section className="android-studio-console"><div className="android-studio-panel-heading"><Terminal size={15} /> Logcat <small>Preview events only</small></div>{logMessages.map((message, index) => <p key={`${index}-${message}`}><time>INFO</time>{message}</p>)}</section>}
          {panel === "build" && <section className="android-studio-build-panel"><div className="android-studio-panel-heading"><Hammer size={15} /> Build output</div><p><strong>Android SDK required</strong></p><p>This browser workspace edits and saves Kotlin, Java, XML, and Gradle source files. It does not compile APKs or run a real emulator.</p><p>Download the active source file, or open the project files in Android Studio to build and install your app.</p></section>}
          <footer className="android-studio-statusbar"><span><Check size={12} /> {saveStatus}</span><span>{activeFileName}</span><span>UTF-8</span></footer>
        </main>

        <aside className="android-studio-preview-pane">
          <header><span><Monitor size={14} /> Live preview <i /></span><small>activity_main.xml</small></header>
          {renderDevice()}
          <p className="android-studio-preview-caption">Updates as layout XML changes · not an Android runtime</p>
        </aside>
      </div>

      <nav className="android-studio-mobile-nav" aria-label="Editor panels">
        <button type="button" className={panel === "code" ? "active" : ""} onClick={() => setPanel("code")}><Code2 size={18} /><span>Code</span></button>
        <button type="button" className={panel === "preview" ? "active" : ""} onClick={() => setPanel("preview")}><Smartphone size={18} /><span>Preview</span></button>
        <button type="button" className={panel === "logcat" ? "active" : ""} onClick={() => setPanel("logcat")}><Terminal size={18} /><span>Logcat</span></button>
        <button type="button" className={panel === "build" ? "active" : ""} onClick={() => setPanel("build")}><Hammer size={18} /><span>Build</span></button>
      </nav>
    </section>
  );
}
