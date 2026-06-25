export function passwordScore(password) {
  const checks = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ];
  return checks.filter(Boolean).length;
}

export function passwordLabel(score) {
  if (score <= 1) return "Weak";
  if (score <= 3) return "Solid";
  return "Excellent";
}
