import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell";
import Button from "../components/Button";
import FormField from "../components/FormField";
import Notice from "../components/Notice";
import { useAsyncAction } from "../hooks/useAsyncAction";
import { api } from "../services/api";

const difficulties = ["easy", "medium", "hard"];
const questionCounts = [1, 2, 3, 4, 5];

export default function InterviewPage() {
  const navigate = useNavigate();
  const { loading, error, run } = useAsyncAction();
  const [form, setForm] = useState({
    user_message: "I have an interview next week and want high-signal coding questions.",
    company: "Google",
    topic: "Dynamic Programming",
    difficulty: "medium",
    question_count: 3,
  });

  const completion = useMemo(() => {
    const filled = Object.values(form).filter((value) => value !== "" && value != null).length;
    return Math.round((filled / Object.keys(form).length) * 100);
  }, [form]);

  const updateForm = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = (event) => {
    event.preventDefault();
    run(async () => {
      const response = await api.createInterview({
        ...form,
        question_count: Number(form.question_count),
      });
      navigate(`/interview/session/${response.session_id}`, { replace: true });
    });
  };

  return (
    <AppShell
      eyebrow="Practice lab"
      title="Generate your next session."
      subtitle="Configure the session, then enter a live workspace with chat, a code editor, test cases, and solution verification."
    >
      <section className="lab-grid">
        <form className="panel form-stack lab-form glass-panel workspace-setup" onSubmit={submit}>
          <div className="form-header">
            <div>
              <p className="eyebrow">Session setup</p>
              <h2>Tailor this run</h2>
            </div>
            <span className="progress-pill">{completion}% ready</span>
          </div>

          <label className="field">
            <span>What are you preparing for?</span>
            <textarea
              value={form.user_message}
              onChange={(event) => updateForm("user_message", event.target.value)}
              rows={5}
              required
            />
          </label>

          <div className="two-column">
            <FormField
              label="Company"
              value={form.company}
              onChange={(event) => updateForm("company", event.target.value)}
              placeholder="Meta, Google, Amazon"
            />
            <FormField
              label="Topic"
              value={form.topic}
              onChange={(event) => updateForm("topic", event.target.value)}
              placeholder="Graphs, DP, Arrays"
            />
          </div>

          <div className="field">
            <span>How many questions?</span>
            <div className="count-picker" role="group" aria-label="Question count">
              {questionCounts.map((count) => (
                <button
                  key={count}
                  type="button"
                  className={Number(form.question_count) === count ? "active" : ""}
                  onClick={() => updateForm("question_count", count)}
                >
                  {count}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <span>Difficulty focus</span>
            <div className="segmented" role="group" aria-label="Difficulty">
              {difficulties.map((difficulty) => (
                <button
                  key={difficulty}
                  type="button"
                  className={form.difficulty === difficulty ? "active" : ""}
                  onClick={() => updateForm("difficulty", difficulty)}
                >
                  {difficulty}
                </button>
              ))}
            </div>
          </div>

          <Notice tone="error">{error}</Notice>
          <Button type="submit" loading={loading}>
            Open live workspace
          </Button>
        </form>

        <div className="empty-state glass-panel workspace-setup-preview">
          <span>AI</span>
          <h2>Live coding workspace</h2>
          <p>
            After generation you&apos;ll get a split view with problem context, a Python editor, live Groq chat with
            memory, sample test cases, and one-click verification.
          </p>
        </div>
      </section>
    </AppShell>
  );
}
