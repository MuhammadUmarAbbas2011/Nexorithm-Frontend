import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { History, LoaderCircle, MessageCircle, Play, Send, ShieldCheck } from "lucide-react";
import AppShell from "../components/AppShell";
import Button from "../components/Button";
import CodeEditor from "../components/CodeEditor";
import InteractionTimeline from "../components/InteractionTimeline";
import Notice from "../components/Notice";
import { useAsyncAction } from "../hooks/useAsyncAction";
import { api } from "../services/api";

export default function SessionWorkspacePage() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const chatEndRef = useRef(null);
  const { loading: bootLoading, error: bootError, run: bootRun } = useAsyncAction();
  const { loading: actionLoading, error: actionError, run: actionRun } = useAsyncAction();

  const [session, setSession] = useState(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [code, setCode] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [runOutput, setRunOutput] = useState(null);
  const [verifyResult, setVerifyResult] = useState(null);
  const [activityFilter, setActivityFilter] = useState("all");

  const activeQuestion = session?.questions?.[questionIndex];

  useEffect(() => {
    bootRun(async () => {
      const payload = await api.getSession(sessionId);
      setSession(payload);
      setQuestionIndex(payload.active_question_index || 0);
      setMessages(payload.chat_messages || []);
      const initialCode =
        payload.code_by_question?.[String(payload.active_question_index || 0)] ||
        payload.questions?.[payload.active_question_index || 0]?.starter_code ||
        "";
      setCode(initialCode);
    }).catch(() => {
      navigate("/interview", { replace: true });
    });
  }, [sessionId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, actionLoading]);

  const activityFilterValue = activityFilter === "current" ? questionIndex : "all";
  const interactionCount = messages.length;

  const sampleTests = useMemo(
    () => activeQuestion?.test_cases?.filter((test) => test.is_sample) || [],
    [activeQuestion],
  );

  const switchQuestion = (index) => {
    if (!session) return;
    const nextCode = session.code_by_question?.[String(index)] || session.questions[index]?.starter_code || "";
    setQuestionIndex(index);
    setCode(nextCode);
    setRunOutput(null);
    setVerifyResult(null);
  };

  const persistCode = (nextCode) => {
    setCode(nextCode);
    actionRun(async () => {
      const updated = await api.saveCode(sessionId, { question_index: questionIndex, code: nextCode });
      setSession(updated);
    });
  };

  const handleRun = () => {
    actionRun(async () => {
      const result = await api.runCode(sessionId, { question_index: questionIndex, code });
      setRunOutput(result);
      setVerifyResult(null);
      if (result.messages?.length) {
        setMessages(result.messages);
      }
    });
  };

  const handleVerify = () => {
    actionRun(async () => {
      const result = await api.verifySolution(sessionId, { question_index: questionIndex, code });
      setVerifyResult(result);
      if (result.messages?.length) {
        setMessages(result.messages);
      }
    });
  };

  const handleChat = (event) => {
    event.preventDefault();
    if (!chatInput.trim()) return;
    const outgoing = chatInput.trim();
    setChatInput("");
    setMessages((current) => [...current, { role: "user", content: outgoing, timestamp: Date.now() / 1000 }]);
    actionRun(async () => {
      const result = await api.sendChat(sessionId, { message: outgoing, question_index: questionIndex });
      setMessages(result.messages);
    });
  };

  if (bootLoading && !session) {
    return (
      <AppShell eyebrow="Practice lab" title="Loading workspace…" subtitle="Restoring your session, editor, and chat history.">
        <div className="workspace-loading glass-panel">
          <LoaderCircle className="spin-icon" size={28} />
          <p>Preparing your live coding session…</p>
        </div>
      </AppShell>
    );
  }

  if (!session || !activeQuestion) {
    return (
      <AppShell eyebrow="Practice lab" title="Session unavailable" subtitle="This session expired or could not be loaded.">
        <Notice tone="error">{bootError || "Session not found."}</Notice>
        <Link to="/interview" className="liquid-btn liquid-btn-primary no-underline mt-4 inline-flex">
          Start a new session
        </Link>
      </AppShell>
    );
  }

  return (
    <AppShell
      eyebrow="Live workspace"
      title={activeQuestion.question}
      subtitle="Chat with the coach, run code, and verify your solution against automated test cases."
      action={
        <div className="workspace-actions">
          <Button type="button" variant="secondary" onClick={handleRun} loading={actionLoading}>
            <Play size={16} />
            Run sample test
          </Button>
          <Button type="button" onClick={handleVerify} loading={actionLoading}>
            <ShieldCheck size={16} />
            Verify solution
          </Button>
        </div>
      }
    >
      <Notice tone="error">{actionError}</Notice>

      <div className="question-tabs">
        {session.questions.map((item, index) => (
          <button
            key={`${item.question}-${index}`}
            type="button"
            className={index === questionIndex ? "active" : ""}
            onClick={() => switchQuestion(index)}
          >
            Q{index + 1}
          </button>
        ))}
      </div>

      <section className="workspace-grid">
        <aside className="workspace-sidebar glass-panel">
          <p className="eyebrow">Problem brief</p>
          <h3>{activeQuestion.question}</h3>
          {activeQuestion.overview && <p className="workspace-copy">{activeQuestion.overview}</p>}
          {activeQuestion.detailed_explanation && (
            <details className="workspace-details" open>
              <summary>Deep dive</summary>
              <p>{activeQuestion.detailed_explanation}</p>
            </details>
          )}
          {activeQuestion.key_concepts?.length > 0 && (
            <div className="concept-row mt-4">
              {activeQuestion.key_concepts.map((concept) => (
                <span key={concept} className="concept-chip">
                  {concept}
                </span>
              ))}
            </div>
          )}
          {sampleTests.length > 0 && (
            <div className="sample-tests">
              <p className="eyebrow">Sample tests</p>
              {sampleTests.map((test, index) => (
                <div key={`${test.label}-${index}`} className="sample-test-card">
                  <strong>{test.label || `Sample ${index + 1}`}</strong>
                  <span>input: {test.input_json}</span>
                  <span>expected: {test.expected_json}</span>
                </div>
              ))}
            </div>
          )}
        </aside>

        <div className="workspace-main">
          <CodeEditor
            value={code}
            language={`Python · ${activeQuestion.entry_point || "solve"}()`}
            minHeight={360}
            onChange={setCode}
            onBlur={() => persistCode(code)}
          />

          {runOutput && (
            <div className="console-panel glass-panel">
              <p className="eyebrow">Console</p>
              <div className="console-meta">
                Exit {runOutput.exit_code} · {runOutput.duration_ms}ms
              </div>
              {runOutput.stdout && <pre>{runOutput.stdout}</pre>}
              {runOutput.stderr && <pre className="console-error">{runOutput.stderr}</pre>}
            </div>
          )}

          {verifyResult && (
            <div className="verify-panel glass-panel">
              <div className="verify-header">
                <p className="eyebrow">Verification</p>
                <span className={verifyResult.passed ? "verify-pass" : "verify-fail"}>
                  {verifyResult.passed_count}/{verifyResult.total_count} tests passed
                </span>
              </div>
              <div className="verify-results">
                {verifyResult.results.map((result) => (
                  <div key={result.index} className={`verify-case ${result.passed ? "pass" : "fail"}`}>
                    <strong>{result.label}</strong>
                    {result.passed ? (
                      <span>Passed</span>
                    ) : (
                      <span>{result.error || `Expected ${result.expected}, got ${result.actual ?? "error"}`}</span>
                    )}
                  </div>
                ))}
              </div>
              <div className="review-box">
                <p className="eyebrow">Coach review</p>
                <pre>{verifyResult.review}</pre>
              </div>
            </div>
          )}
        </div>

        <aside className="chat-panel glass-panel">
          <div className="chat-panel-header">
            <MessageCircle size={18} />
            <div>
              <strong>Live coach</strong>
              <p className="chat-panel-subtitle">{interactionCount} interaction{interactionCount === 1 ? "" : "s"}</p>
            </div>
          </div>
          <div className="chat-scroll">
            <InteractionTimeline
              messages={messages}
              questions={session.questions}
              filterQuestionIndex={activityFilterValue}
              compact
            />
            {actionLoading && (
              <div className="chat-bubble chat-assistant">
                <LoaderCircle className="spin-icon" size={16} />
                Thinking…
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
          <form className="chat-form" onSubmit={handleChat}>
            <textarea
              value={chatInput}
              onChange={(event) => setChatInput(event.target.value)}
              placeholder="Ask the coach anything about this question…"
              rows={3}
            />
            <button type="submit" className="liquid-btn liquid-btn-primary" disabled={actionLoading || !chatInput.trim()}>
              <Send size={16} />
              Send
            </button>
          </form>
        </aside>
      </section>

      <section className="activity-panel glass-panel">
        <div className="activity-panel-header">
          <div className="activity-panel-title">
            <History size={18} />
            <div>
              <strong>Session activity</strong>
              <p>Every chat, code run, verification, and coach review in this session.</p>
            </div>
          </div>
          <div className="activity-filters">
            <button
              type="button"
              className={activityFilter === "all" ? "active" : ""}
              onClick={() => setActivityFilter("all")}
            >
              All ({interactionCount})
            </button>
            <button
              type="button"
              className={activityFilter === "current" ? "active" : ""}
              onClick={() => setActivityFilter("current")}
            >
              Q{questionIndex + 1} only
            </button>
          </div>
        </div>
        <div className="activity-scroll">
          <InteractionTimeline
            messages={messages}
            questions={session.questions}
            filterQuestionIndex={activityFilterValue}
          />
        </div>
      </section>
    </AppShell>
  );
}
