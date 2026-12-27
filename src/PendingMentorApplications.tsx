import { useEffect, useState } from "react";
import { ArrowLeft, BadgeCheck, LoaderCircle, Lock, RefreshCw, UserRoundSearch } from "lucide-react";
import { supabase } from "./lib/supabase";
import {
  loadMentorAccount,
  loadMentorApplications,
  reviewMentorApplication,
  type MentorProfile,
} from "./mentorMarket";

export default function PendingMentorApplications() {
  const [isPlatformMentor, setIsPlatformMentor] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [applications, setApplications] = useState<MentorProfile[]>([]);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  async function refresh() {
    setLoading(true);
    const account = await loadMentorAccount();
    const permitted = Boolean(account?.platform_mentor);
    setIsPlatformMentor(permitted);
    if (permitted) {
      const rows = await loadMentorApplications();
      setApplications(rows.filter((row) => row.status === "pending"));
    } else {
      setApplications([]);
    }
    setLoading(false);
  }

  useEffect(() => { void refresh(); }, []);

  async function decide(application: MentorProfile, status: "approved" | "suspended") {
    setBusy(application.user_id);
    const error = await reviewMentorApplication(application.user_id, status);
    if (!error && status === "approved") {
      try {
        await supabase?.functions.invoke("mentorship-notify", { body: {} });
      } catch {
        // The scheduled notifier retries queued letters if the immediate call fails.
      }
    }
    setBusy(null);
    setNotice(error
      ? { ok: false, text: error }
      : { ok: true, text: `${application.display_name} ${status}.` });
    if (!error) void refresh();
  }

  return (
    <section className="mkt-studio" aria-label="Pending mentor applications">
      <header className="mkt-studio-head">
        <span className="mkt-kicker"><UserRoundSearch size={14} /> APPLICATION REVIEW</span>
        <h1>Pending mentor applications</h1>
        <p>Review applicant profiles and decide who can open a mentor storefront.</p>
        <div className="mkt-studio-stats">
          <span className="mkt-stat">{applications.length} waiting</span>
          <button type="button" className="mkt-ghost" onClick={() => void refresh()} disabled={loading}>
            {loading ? <LoaderCircle size={14} className="mkt-spin" /> : <RefreshCw size={14} />} Refresh
          </button>
          <a className="mkt-ghost" href="/mentor-studio"><ArrowLeft size={14} /> Mentor Studio</a>
        </div>
      </header>

      {notice && <p className={`mkt-notice ${notice.ok ? "good" : "bad"}`}>{notice.text}</p>}
      {loading ? (
        <section className="mkt-panel"><p className="mkt-empty"><LoaderCircle size={15} className="mkt-spin" /> Loading applications…</p></section>
      ) : !isPlatformMentor ? (
        <section className="mkt-panel">
          <h2><Lock size={16} /> Restricted page</h2>
          <p className="mkt-empty">Application review is only available to platform mentors.</p>
        </section>
      ) : applications.length === 0 ? (
        <section className="mkt-panel">
          <h2><BadgeCheck size={16} /> All caught up</h2>
          <p className="mkt-empty">There are no pending mentor applications right now.</p>
        </section>
      ) : (
        <section className="mkt-panel" aria-label="Applications waiting for review">
          <h2><UserRoundSearch size={16} /> Waiting for review <span className="mkt-count">{applications.length}</span></h2>
          <ul className="mkt-app-list">
            {applications.map((application) => (
              <li key={application.user_id} className="mkt-app">
                <div>
                  <strong>{application.display_name}</strong>
                  <span className="mkt-state">{application.applicant_type === "fresher" ? "Fresher" : "Professional"}</span>
                  <span>{application.headline || "No headline"}{application.city ? ` · ${application.city}` : ""}</span>
                  {application.expertise?.length ? <span>Expertise: {application.expertise.join(", ")}</span> : null}
                  <span className="mkt-mono">{application.upi_id} · {application.payee_name}</span>
                  <span className="mkt-small">{application.email || "No email on the login"}</span>
                  <p>{application.bio || "No bio filled in."}</p>
                  {application.qr_image_url && <a href={application.qr_image_url} target="_blank" rel="noopener noreferrer">View uploaded UPI QR</a>}
                </div>
                <div className="mkt-app-actions">
                  <span className="mkt-state pending">pending</span>
                  <button type="button" className="mkt-primary" onClick={() => void decide(application, "approved")} disabled={busy !== null}>
                    {busy === application.user_id ? <LoaderCircle size={14} className="mkt-spin" /> : <BadgeCheck size={14} />} Approve
                  </button>
                  <button type="button" className="mkt-ghost" onClick={() => void decide(application, "suspended")} disabled={busy !== null}>Suspend</button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  );
}
