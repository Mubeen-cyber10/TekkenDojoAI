/** Client-side validation helpers. React escapes all rendered text (XSS-safe);
 * we additionally strip control chars / angle brackets from free text. */

export const sanitize = (s: string, max = 500) =>
  s.replace(/[\u0000-\u001f\u007f<>]/g, "").slice(0, max);

const EMAIL_RE = /^[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9.-]{1,190}\.[A-Za-z]{2,24}$/;
export function validateEmail(v: string) {
  const s = v.trim();
  if (!s) return "Email is required.";
  if (!EMAIL_RE.test(s) || s.includes("..")) return "Enter a valid email address, like name@example.com.";
  return "";
}

export function validateUsername(v: string) {
  const s = v.trim();
  if (!s) return "Username is required.";
  if (s.length < 3 || s.length > 20) return "Username must be 3 to 20 characters.";
  if (!/^[A-Za-z0-9_]+$/.test(s)) return "Use only letters, numbers and underscore.";
  if (!/^[A-Za-z]/.test(s)) return "Username must start with a letter.";
  return "";
}

export const PASSWORD_RULES = [
  { id: "len", label: "At least 8 characters", test: (p: string) => p.length >= 8 },
  { id: "upper", label: "One uppercase letter", test: (p: string) => /[A-Z]/.test(p) },
  { id: "lower", label: "One lowercase letter", test: (p: string) => /[a-z]/.test(p) },
  { id: "num", label: "One number", test: (p: string) => /\d/.test(p) },
  { id: "sym", label: "One symbol (!@#$…)", test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];

export function passwordScore(p: string) {
  let s = PASSWORD_RULES.filter((r) => r.test(p)).length;
  if (p.length >= 12) s += 1;
  return Math.min(s, 6); // 0..6
}
export function passwordLabel(score: number) {
  return ["Too weak", "Very weak", "Weak", "Fair", "Good", "Strong", "Very strong"][score];
}
export function validatePassword(p: string) {
  if (!p) return "Password is required.";
  const failed = PASSWORD_RULES.filter((r) => !r.test(p));
  if (failed.length) return `Password needs: ${failed.map((f) => f.label.toLowerCase()).join(", ")}.`;
  return "";
}
/** login only needs a non-empty password of sane length */
export function validateLoginPassword(p: string) {
  if (!p) return "Password is required.";
  if (p.length < 8) return "Password must be at least 8 characters.";
  return "";
}

export function validateUrl(v: string) {
  const s = v.trim();
  if (!s) return "URL is required.";
  try {
    const u = new URL(s);
    if (u.protocol !== "https:" && u.protocol !== "http:") return "Only http(s) links are allowed.";
    return "";
  } catch {
    return "Enter a full link starting with https://";
  }
}

/** Simple client-side cooldown (anti double-submit / brute force feel). */
export function useCooldownKey(key: string) {
  return {
    remaining(): number {
      if (typeof window === "undefined") return 0;
      const until = Number(window.sessionStorage.getItem("cd_" + key) || 0);
      return Math.max(0, Math.ceil((until - Date.now()) / 1000));
    },
    start(seconds: number) {
      window.sessionStorage.setItem("cd_" + key, String(Date.now() + seconds * 1000));
    },
  };
}
