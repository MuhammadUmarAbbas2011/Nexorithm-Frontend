export default function Button({
  children,
  className = "",
  loading = false,
  variant = "primary",
  ...props
}) {
  return (
    <button className={`btn btn-${variant} ${className}`} disabled={loading || props.disabled} {...props}>
      {loading && <span className="spinner" aria-hidden="true" />}
      {children}
    </button>
  );
}
