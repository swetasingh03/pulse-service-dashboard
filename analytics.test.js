import test from "node:test";
import assert from "node:assert/strict";
import { clean, summary, compare } from "./analytics.js";
import raw from "./service-usage.json" with { type: "json" };
const rows = clean(raw);
test("deduplicate and quarantine the conflicting label", () => {
  assert.equal(rows.length, 239);
  assert.equal(new Set(rows.map((r) => r.service + r.date)).size, 239);
  assert.equal(summary(rows).requests, 44229319);
});
test("exclude disputed charge without losing traffic", () => {
  assert.equal(summary(rows).cost, 16713.25);
  assert.equal(rows.filter((r) => r.cost_usd === null).length, 1);
});
test("missing latency stays missing", () =>
  assert.equal(summary(rows.filter((r) => r.p95_ms === null)).latency, null));
test("weight by volume", () =>
  assert.equal(
    summary([
      { requests: 10, errors: 1 },
      { requests: 90, errors: 0 },
    ]).rate,
    1,
  ));
test("no denominator", () => assert.equal(summary([]).rate, null));
test("search degradation", () =>
  assert.ok(
    compare(
      rows.filter((r) => r.service === "search"),
      [...new Set(rows.map((r) => r.date))],
    ).delta > 1.8,
  ));
test("resolve case conflicts within one service day and region only", () => {
  const row = {
    date: "2026-10-01",
    service: "billing",
    region: "one",
    requests: 42,
  };
  const other = { ...row, service: "Billing", requests: 100 };
  assert.deepEqual(
    clean([other, row, { ...other, region: "two" }]).map((r) => r.requests),
    [42, 100],
  );
});
test("short range compares two adjacent three-day windows", () => {
  const days = Array.from({ length: 7 }, (_, i) => String(i));
  const result = compare(
    days.map((date, i) => ({ date, requests: 100, errors: i })),
    days,
  );
  assert.equal(result.n, 3);
  assert.equal(result.delta, 3);
});
