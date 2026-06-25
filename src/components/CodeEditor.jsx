export default function CodeEditor({ value, onChange, onBlur, language = "python", minHeight = 360 }) {
  return (
    <div className="code-editor-shell" style={{ minHeight }}>
      <div className="code-editor-toolbar">
        <span>{language}</span>
      </div>
      <textarea
        className="code-editor-input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        aria-label="Code editor"
      />
    </div>
  );
}
