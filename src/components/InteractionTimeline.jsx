import { Bot, MessageCircle, Play, ShieldCheck, User } from "lucide-react";

const typeMeta = {
  chat: { label: "Chat", icon: MessageCircle, className: "interaction-chat" },
  run: { label: "Code run", icon: Play, className: "interaction-run" },
  verify: { label: "Verification", icon: ShieldCheck, className: "interaction-verify" },
  coach_review: { label: "Coach review", icon: Bot, className: "interaction-coach" },
};

function formatTime(timestamp) {
  if (!timestamp) return "";
  return new Date(timestamp * 1000).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function InteractionItem({ message, questionLabel }) {
  const meta = typeMeta[message.interaction_type] || typeMeta.chat;
  const Icon = message.role === "user" ? User : meta.icon;
  const roleLabel =
    message.role === "user" ? "You" : message.role === "assistant" ? "Nexorithm coach" : "System";

  return (
    <article className={`interaction-item ${meta.className}`}>
      <div className="interaction-item-header">
        <span className="interaction-badge">
          <Icon size={14} />
          {meta.label}
        </span>
        <span className="interaction-meta">
          {questionLabel ? `${questionLabel} · ` : ""}
          {roleLabel} · {formatTime(message.timestamp)}
        </span>
      </div>
      <pre className="interaction-body">{message.content}</pre>
    </article>
  );
}

export default function InteractionTimeline({ messages, questions, filterQuestionIndex = null, compact = false }) {
  const filtered = (messages || []).filter((message) => {
    if (filterQuestionIndex === null || filterQuestionIndex === "all") return true;
    if (message.question_index == null) return true;
    return message.question_index === filterQuestionIndex;
  });

  if (filtered.length === 0) {
    return (
      <p className="chat-empty">
        No interactions yet. Chat with the coach, run sample tests, or verify your solution to build your session history.
      </p>
    );
  }

  return (
    <div className={compact ? "interaction-list compact" : "interaction-list"}>
      {filtered.map((message, index) => {
        const questionLabel =
          message.question_index != null ? `Q${message.question_index + 1}` : null;
        const title =
          message.question_index != null && questions?.[message.question_index]
            ? questions[message.question_index].question
            : null;

        return (
          <div key={`${message.timestamp}-${index}`}>
            <InteractionItem
              message={message}
              questionLabel={questionLabel}
            />
            {!compact && title && (
              <p className="interaction-question-ref">{title}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
