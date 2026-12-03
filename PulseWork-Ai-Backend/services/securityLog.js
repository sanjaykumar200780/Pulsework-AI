export function securityLog(event, details = {}) {
  const safe = {
    event,
    userId: details.userId ? String(details.userId) : undefined,
    ip: details.ip,
    at: new Date().toISOString(),
  };
  console.warn(JSON.stringify(safe));
}
