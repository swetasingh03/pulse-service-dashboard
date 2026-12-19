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
