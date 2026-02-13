// Extract user ID from JWT without a library (base64 decode the payload)
function getUserId(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) return null;

  try {
    const token = header.split(" ")[1];
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64").toString());
    return payload.sub || null;
  } catch {
    return null;
  }
}

// Log method, path, status code, response time, and user ID (if authenticated)
export function logger(req, res, next) {
  const start = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - start;
    const userId = getUserId(req);
    const parts = [`${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`];

    if (userId) {
      parts.push(`user=${userId}`);
    }

    console.log(parts.join(" "));
  });

  next();
}
