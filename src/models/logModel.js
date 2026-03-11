export async function logEvent(event) {
  const payload = {
    ts: new Date().toISOString(),
    ...event,
  };
  // Prototype logging. In production, send to DB/ELK/Cloud Logging.
  // Keep it non-blocking and safe.
  try {
    console.log(JSON.stringify(payload));
  } catch {
    console.log(payload);
  }
}
