const SENSITIVE_KEY_EXACT = new Set([
  "key",
  "password",
  "passwordhash",
  "passwd",
  "pass",
  "adminpassword",
  "token",
  "accesstoken",
  "refreshtoken",
  "idtoken",
  "jwt",
  "tokenhash",
  "authorization",
  "cookie",
  "cookies",
  "setcookie",
  "csrf",
  "csrftoken",
  "xcsrftoken",
  "apikey",
  "apisecret",
  "secret",
  "secretkey",
  "privatekey",
  "accesskey",
  "clientsecret",
  "jwtsecret",
  "geminiapikey",
  "cloudinaryapikey",
  "cloudinaryapisecret",
  "secureurl",
  "cloudinaryid",
  "prompt",
  "body",
  "rawbody",
  "reqbody",
  "buffer",
  "filebuffer",
  "filecontent",
  "credentials",
]);

function normalizeKey(key) {
  return String(key).toLowerCase().replace(/[^a-z0-9]/g, "");
}

function isSensitiveKey(key) {
  const normalized = normalizeKey(key);
  if (normalized === "eventkey") return false;
  if (SENSITIVE_KEY_EXACT.has(normalized)) return true;
  return /(password|secret|token|cookie|authorization|apikey|privatekey|accesskey)$/.test(normalized);
}

export function stripControlChars(value) {
  // Strip CR/LF and ASCII control characters to prevent log line forging.
  return String(value).replace(/[\r\n\x00-\x1f\x7f]+/g, " ").trim();
}

export function sanitizeText(value, maxLength = 200) {
  if (value === undefined || value === null) return "";
  const cleaned = stripControlChars(value);
  return cleaned.length > maxLength ? cleaned.slice(0, maxLength) : cleaned;
}

export function stripQuery(url) {
  if (!url || typeof url !== "string") return "/";
  const base = url.split(/[?#]/, 1)[0] || "/";
  return sanitizeText(base, 200) || "/";
}

export function maskEmail(email) {
  if (typeof email !== "string") return undefined;
  const cleaned = stripControlChars(email).toLowerCase();
  const atIndex = cleaned.lastIndexOf("@");
  if (atIndex <= 0 || atIndex === cleaned.length - 1) return undefined;
  const local = cleaned.slice(0, atIndex);
  const domain = cleaned.slice(atIndex + 1);
  if (!domain) return undefined;
  const prefix = local.length <= 1 ? "*" : `${local[0]}***`;
  return sanitizeText(`${prefix}@${domain}`, 200);
}

export function redact(value, seen = new WeakSet()) {
  if (value === null || value === undefined) return value;
  if (typeof value === "string") return sanitizeText(value, 500);
  if (typeof value === "number" || typeof value === "boolean") return value;
  if (typeof value === "bigint") return String(value);
  if (value instanceof Date) return value.toISOString();

  if (value instanceof Error) {
    return {
      name: sanitizeText(value.name, 100),
      message: sanitizeText(value.message, 300),
      ...(value.stack ? { stack: String(value.stack) } : {}),
    };
  }

  if (Buffer.isBuffer(value)) return undefined;

  if (Array.isArray(value)) {
    if (seen.has(value)) return "[Circular]";
    seen.add(value);
    return value.map((item) => redact(item, seen));
  }

  if (typeof value === "object") {
    if (seen.has(value)) return "[Circular]";
    seen.add(value);
    const out = {};
    for (const [key, entry] of Object.entries(value)) {
      if (isSensitiveKey(key)) continue;
      if (normalizeKey(key) === "email") {
        const masked = maskEmail(entry);
        if (masked !== undefined) out[key] = masked;
        continue;
      }
      if (key === "stack" && typeof entry === "string") {
        out[key] = entry;
        continue;
      }
      if (key === "path" || key === "userAgent") {
        out[key] = sanitizeText(entry, 200);
        continue;
      }
      const cleanEntry = redact(entry, seen);
      if (cleanEntry !== undefined) out[key] = cleanEntry;
    }
    return out;
  }

  return undefined;
}
