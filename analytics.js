export function clean(data) {
  const seen = new Set(),
    rows = [];
  for (const r of data) {
    const id = JSON.stringify(r);
    if (seen.has(id)) continue;
    seen.add(id);
    // Conflicting mixed-case row on Oct 19. Do not guess which service owns it.
    if (
      r.service === "Payments-API" &&
      data.some((x) => x.date === r.date && x.service === "payments-api")
    )
      continue;
    rows.push({
      ...r,
      service: r.service.toLowerCase(),
      cost_usd: r.cost_usd < 0 ? null : r.cost_usd,
    });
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
  const recent = windowStats(days.slice(-n)),
    before = windowStats(days.slice(-2 * n, -n));
  return {
    recent,
    before,
    n,
    delta:
      recent.rate == null || before.rate == null
        ? null
        : recent.rate - before.rate,
  };
}
