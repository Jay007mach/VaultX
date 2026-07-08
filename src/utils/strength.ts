export type StrengthLabel = "Weak" | "Medium" | "Strong" | "Very Strong";

export interface StrengthResult {
  score: number;
  label: StrengthLabel;
  suggestions: string[];
}

const COMMON_WORDS = [
  "password", "qwerty", "admin", "welcome", "letmein", "dragon", "monkey",
  "master", "login", "abc123", "iloveyou", "sunshine", "princess", "football",
  "baseball", "superman", "batman", "shadow", "hello", "freedom", "whatever",
  "trustno1", "starwars", "computer", "secret", "summer", "winter", "killer",
  "charlie", "jordan", "hunter", "ranger", "soccer", "hockey", "banana",
];

const SEQUENCES = [
  "abcdefghijklmnopqrstuvwxyz",
  "zyxwvutsrqponmlkjihgfedcba",
  "0123456789",
  "9876543210",
  "qwertyuiop",
  "asdfghjkl",
  "zxcvbnm",
];

export function analyzePassword(password: string): StrengthResult {
  if (!password) {
    return { score: 0, label: "Weak", suggestions: ["Enter a password to analyze."] };
  }
  const suggestions: string[] = [];
  let score = Math.min(40, password.length * 3);
  if (password.length < 12) suggestions.push("Use at least 12 characters.");

  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  score += [hasLower, hasUpper, hasDigit, hasSymbol].filter(Boolean).length * 12;
  if (!hasUpper) suggestions.push("Add uppercase letters.");
  if (!hasLower) suggestions.push("Add lowercase letters.");
  if (!hasDigit) suggestions.push("Add numbers.");
  if (!hasSymbol) suggestions.push("Add symbols such as ! @ # $.");

  const lower = password.toLowerCase();
  if (COMMON_WORDS.some(w => lower.includes(w))) {
    score -= 25;
    suggestions.push("Avoid common dictionary words.");
  }
  if (/(.)\1{2,}/.test(password)) {
    score -= 12;
    suggestions.push("Avoid repeating the same character.");
  }
  let sequential = false;
  for (const seq of SEQUENCES) {
    for (let i = 0; i + 3 <= lower.length; i++) {
      if (seq.includes(lower.slice(i, i + 3))) {
        sequential = true;
        break;
      }
    }
    if (sequential) break;
  }
  if (sequential) {
    score -= 12;
    suggestions.push("Avoid sequential characters like abc or 123.");
  }

  score = Math.max(0, Math.min(100, score));
  const label: StrengthLabel = score < 35 ? "Weak" : score < 60 ? "Medium" : score < 80 ? "Strong" : "Very Strong";
  if (label === "Very Strong" && suggestions.length === 0) {
    suggestions.push("Great password. Store it safely.");
  }
  return { score, label, suggestions };
}
