export default function FormField({ label, hint, right, className = "", ...props }) {
  return (
    <label className={`field ${className}`}>
      <span>{label}</span>
      <div className="field-control">
        <input {...props} />
        {right}
      </div>
      {hint && <small>{hint}</small>}
    </label>
  );
}
