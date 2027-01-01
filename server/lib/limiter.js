// Tiny in-memory rate limiter: allow `max` hits per `windowMs` for each key (usually the IP).
function createLimiter(max, windowMs) {
  const hits = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [key, list] of hits) {
      const fresh = list.filter((t) => now - t < windowMs);
      fresh.length ? hits.set(key, fresh) : hits.delete(key);
    }
  }, 60 * 1000).unref();

  return {
    // returns true if allowed, false if the limit is reached
    hit(key) {
      const now = Date.now();
      const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
      if (list.length >= max) {
        hits.set(key, list);
        return false;
      }
      list.push(now);
      hits.set(key, list);
      return true;
    }
  };
}

module.exports = { createLimiter };
