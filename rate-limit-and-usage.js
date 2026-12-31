// rate-limit-and-usage.js
const windowMs = 60 * 1000; // 1 minute
const maxRequestsPerWindow = 15; // per IP/session
const buckets = new Map();

export function tutorRateLimiter(req, res, next) {
  const key = req.ip || req.headers['x-forwarded-for'] || 'unknown';
  const now = Date.now();
  const entry = buckets.get(key) || { count: 0, resetAt: now + windowMs };

  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + windowMs;
  }

  entry.count += 1;
  buckets.set(key, entry);

  if (entry.count > maxRequestsPerWindow) {
    return res.status(429).json({
      error: 'Too many tutor requests. Please wait a moment before asking again.'
    });
  }
  next();
}

export function logTokenUsage({ route, language, model, usageMetadata }) {
  const promptTokens = usageMetadata?.promptTokenCount ?? 0;
  const outputTokens = usageMetadata?.candidatesTokenCount ?? 0;
  const totalTokens = usageMetadata?.totalTokenCount ?? promptTokens + outputTokens;

  console.log(
    JSON.stringify({
      type: 'token_usage',
      ts: new Date().toISOString(),
      route,
      language,
      model,
      promptTokens,
      outputTokens,
      totalTokens
    })
  );
}