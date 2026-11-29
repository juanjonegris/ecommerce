// Shared redaction helpers for the GH-5 spike scripts. Throwaway code, not part of apps/.
const SENSITIVE_KEY =
  /token|secret|password|authorization|email|identification|phone|address|first_six|last_four|cardholder/i;

export function redact(value) {
  if (Array.isArray(value)) {
    return value.map((item) => redact(item));
  }
  if (value !== null && typeof value === 'object') {
    const out = {};
    for (const [key, inner] of Object.entries(value)) {
      out[key] = SENSITIVE_KEY.test(key) ? '[redacted]' : redact(inner);
    }
    return out;
  }
  return value;
}

export function log(event, fields = {}) {
  console.log(JSON.stringify({ event, ...redact(fields) }));
}
