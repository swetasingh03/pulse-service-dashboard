// Prefer the canonical label when two differently spelled records conflict.
export function clean(data) {
  const key = (r, name) => JSON.stringify([r.date, r.region, name]);
  const labels = new Set(data.map((r) => key(r, r.service)));
  const seen = new Set(),
    rows = [];
  for (const r of data) {
    const service = r.service.trim().toLowerCase();
    if (r.service !== service && labels.has(key(r, service))) continue;
    const id = JSON.stringify([
      key(r, service),
      r.requests,
      r.errors,
      r.p95_ms,
      r.cost_usd,
    ]);
    if (seen.has(id)) continue;
    seen.add(id);
    rows.push({ ...r, service, cost_usd: r.cost_usd < 0 ? null : r.cost_usd });
  }
  return rows.sort((a, b) => a.date.localeCompare(b.date));
}
export function summary(rows) {
  const sum = (k) => rows.reduce((s, r) => s + r[k], 0);
  const requests = sum("requests"),
    errors = sum("errors"),
    times = rows.map((r) => r.p95_ms).filter(Number.isFinite);
  const costs = rows.map((r) => r.cost_usd).filter(Number.isFinite);
  return {
    requests: rows.length ? requests : null,
    errors,
    rate: requests ? (100 * errors) / requests : null,
    latency: times.length ? Math.max(...times) : null,
    cost: costs.length
      ? costs.reduce((s, x) => s + Math.round(x * 100), 0) / 100
      : null,
  };
}
export function compare(rows, days) {
  const n = Math.min(7, Math.floor(days.length / 2));
  const windowStats = (d) => summary(rows.filter((r) => d.includes(r.date)));
  const complete =
    n > 0 &&
    days.slice(-2 * n).every((day) => rows.some((r) => r.date === day));
  const recent = windowStats(n ? days.slice(-n) : []),
    before = windowStats(days.slice(-2 * n, -n));
  return {
    recent,
    before,
    n,
    delta:
      !complete || recent.rate == null || before.rate == null
        ? null
        : recent.rate - before.rate,
  };
}

export function validSnapshot(rows) {
  const count = (x) => Number.isSafeInteger(x) && x >= 0;
  const optional = (x) => x === null || (Number.isFinite(x) && x >= 0);
  return (
    Array.isArray(rows) &&
    rows.length > 0 &&
    rows.every(
      (r) =>
        r &&
        typeof r.date === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(r.date) &&
        Number.isFinite(Date.parse(r.date)) &&
        new Date(r.date).toISOString().startsWith(r.date) &&
        typeof r.service === "string" &&
        /^[a-z0-9][a-z0-9-]*$/.test(r.service) &&
        typeof r.region === "string" &&
        /^[a-z0-9][a-z0-9-]*$/.test(r.region) &&
        count(r.requests) &&
        count(r.errors) &&
        r.errors <= r.requests &&
        optional(r.p95_ms) &&
        optional(r.cost_usd),
    )
  );
}
