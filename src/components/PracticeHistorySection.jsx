import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRightCircle, ChevronDown, ChevronUp, History, LoaderCircle } from "lucide-react";
import InteractionTimeline from "./InteractionTimeline";
import { useAuth } from "../context/useAuth";
import { api } from "../services/api";

function formatDate(timestamp) {
  if (!timestamp) return "";
  return new Date(timestamp * 1000).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function sessionMeta(session) {
  return [session.company, session.topic, session.difficulty].filter(Boolean).join(" · ");
}

function PracticeHistoryCard({ session }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <article className="history-card">
      <div className="history-card-header">
        <div>
          <p className="eyebrow">{sessionMeta(session) || "General practice"}</p>
          <h3>{session.title}</h3>
          <p className="history-card-meta">
            {session.interaction_count} interaction{session.interaction_count === 1 ? "" : "s"} ·{" "}
            {session.question_count} question{session.question_count === 1 ? "" : "s"} · Last active{" "}
            {formatDate(session.last_activity_at)}
          </p>
          {session.last_message_preview && !expanded && (
            <p className="history-card-preview">{session.last_message_preview}</p>
          )}
        </div>
        <div className="history-card-actions">
          <button type="button" className="history-toggle" onClick={() => setExpanded((value) => !value)}>
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            {expanded ? "Hide chat" : "View chat"}
          </button>
          <Link to={`/interview/session/${session.session_id}`} className="liquid-btn liquid-btn-secondary no-underline">
            Open session
            <ArrowRightCircle size={16} />
          </Link>
        </div>
      </div>
      {expanded && (
        <div className="history-card-body">
          <InteractionTimeline messages={session.messages} compact />
        </div>
      )}
    </article>
  );
}

export default function PracticeHistorySection() {
  const { isAuthenticated, tokens } = useAuth();
  const [history, setHistory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated || !tokens?.access_token) {
      setLoading(false);
      setHistory(null);
      setError("");
      return undefined;
    }

    let active = true;

    async function loadHistory() {
      setLoading(true);
      setError("");
      try {
        const payload = await api.getPracticeHistory();
        if (active) {
          setHistory(payload);
        }
      } catch (loadError) {
        if (active) {
          setError(loadError.message || "Could not load practice history.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadHistory();
    return () => {
      active = false;
    };
  }, [isAuthenticated, tokens?.access_token]);

  return (
    <section className="liquid-card liquid-glass-strong mt-6 sm:p-8 p-6">
      <div className="history-section-header">
        <div className="history-section-title">
          <History size={20} />
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-accent)]">
              Practice history
            </p>
            <h2 className="text-2xl font-black text-[#192837]" style={{ fontFamily: "var(--font-heading)" }}>
              Your past sessions and coach chats
            </h2>
          </div>
        </div>
        <Link to="/interview" className="liquid-btn liquid-btn-primary no-underline">
          New practice
          <ArrowRightCircle size={18} />
        </Link>
      </div>

      {loading && (
        <div className="history-loading">
          <LoaderCircle className="spin-icon" size={24} />
          <p>Loading your practice sessions…</p>
        </div>
      )}

      {!loading && error && (
        <p className="history-empty error">
          {error.includes("401") || error.toLowerCase().includes("credentials")
            ? "Your session expired. Please sign in again to view practice history."
            : error}
        </p>
      )}

      {!loading && !error && history?.total === 0 && (
        <p className="history-empty">
          No practice sessions yet. Start your first interview run and every chat, run, and verification will show up here.
        </p>
      )}

      {!loading && !error && history?.total > 0 && (
        <div className="history-list">
          {history.sessions.map((session) => (
            <PracticeHistoryCard key={session.session_id} session={session} />
          ))}
        </div>
      )}
    </section>
  );
}
