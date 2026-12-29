import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ClerkProvider } from "@clerk/clerk-react";
import App from "./App";
import "bootstrap/dist/css/bootstrap.min.css";
import "./bootstrap-compat.css";
import "./styles.css";
import "./redesign.css";
import "./deva-runner.css";
import "./deva-course.css";
import "./programming-basics-course.css";
import "./mentorship.css";
import "./guru.css";
import "./cslabs.css";
import "./pattern-library.css";
import "./mentees.css";
import "./marketplace.css";
import "./articleReader.css";
import "./dsa-article-reader.css";
import "./home.css";
import "./study-plan.css";
import "./ai-practice-sheet.css";
import "./dashboard-hub.css";
import "./progress-dashboard.css";
import "./tribute-page.css";
import "./dsa-ai-roadmap.css";
import "./ai-builder.css";
import "./ai-training.css";
import "./pattern-wise-sheet.css";
import "./full-app-ui.css";
import "./nav-redesign.css";
import "./modern-theme.css";
import "./live-code-editor.css";
import "./site-refresh.css";
import "./javascript-oop-course.css";

const clerkPublishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const hasClerkPublishableKey =
  Boolean(clerkPublishableKey) &&
  !/(your|replace|placeholder)/i.test(clerkPublishableKey ?? "");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {hasClerkPublishableKey ? (
      <ClerkProvider publishableKey={clerkPublishableKey!}>
        <App />
      </ClerkProvider>
    ) : (
      <main className="setup-required">
        <h1>Clerk setup required</h1>
        <p>Add VITE_CLERK_PUBLISHABLE_KEY to your .env file to enable sign in.</p>
      </main>
    )}
  </StrictMode>,
);
