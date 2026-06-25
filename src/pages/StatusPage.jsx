import { useEffect, useState } from "react";
import AppShell from "../components/AppShell";
import Button from "../components/Button";
import Notice from "../components/Notice";
import { api } from "../services/api";

export default function StatusPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [health, setHealth] = useState(null);
  const [ready, setReady] = useState(null);

  const checkStatus = async () => {
    setLoading(true);
    setError("");
    try {
      const [healthResponse, readyResponse] = await Promise.all([api.health(), api.ready()]);
      setHealth(healthResponse);
      setReady(readyResponse);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    Promise.all([api.health(), api.ready()])
      .then(([healthResponse, readyResponse]) => {
        if (ignore) return;
        setHealth(healthResponse);
        setReady(readyResponse);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <AppShell
      eyebrow="System"
      title="Service status"
      subtitle="Live health checks for the Nexorithm backend."
      action={<Button onClick={checkStatus} loading={loading}>Refresh</Button>}
    >
      <Notice tone="error">{error}</Notice>
      <section className="stat-grid">
        <StatusCard title="Health" payload={health} ok={health?.status === "ok"} />
        <StatusCard title="Readiness" payload={ready} ok={ready?.status === "ready"} />
      </section>
    </AppShell>
  );
}

function StatusCard({ title, payload, ok }) {
  return (
    <article className="metric-card status-card glass-panel">
      <span>{title}</span>
      <strong>{payload ? (ok ? "Online" : "Check") : "Waiting"}</strong>
      <pre>{JSON.stringify(payload || { status: "not checked" }, null, 2)}</pre>
    </article>
  );
}
