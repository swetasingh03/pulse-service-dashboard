# Pulse

[Open the live dashboard](https://pulse-sweta03.vercel.app/) · [View the API](https://pulse-sweta03.vercel.app/api/usage)

The first screen highlights the largest increase in error rate. Choose Inspect to isolate that service, then compare its daily errors with latency and traffic. The chart opens on error rate because aggregate traffic can hide a reliability problem. The theme follows the device until you choose light or dark.

A morning operations dashboard for the October 1–30, 2026 service snapshot. Start with the priority insight, inspect the selected service, then switch between volume, error rate, peak latency and known cost. Search narrows the table and its CSV export.

## Run

Use Node 22.13+ or 24 with npm. From a clean checkout run `npm ci && npm run dev`. Open the URL printed by Vite. For tests run `npm test`. For a production check run `npm run build && npx vite preview`.

React, Recharts and a canvas animation render a small snapshot served by GET /api/usage. Both local servers use the same handler as Vercel. On Vercel select Vite, use dist as the output and keep api/ at the project root. No keys or database required.

## Calculation decisions

- Remove one identical Oct 12 payments-api row. Quarantine the conflicting Oct 19 Payments-API record because the canonical service already has data. Web-gateway is missing that day. The volume resembles gateway traffic but attribution requires source confirmation. Counts are partial.
- Sort by date, including the out-of-order Oct 25 ledger entry. Exclude the disputed negative Oct 9 search amount from known costs, retaining other fields. Sum integer cents. Two null latencies stay missing.
- Divide summed errors by summed requests. Peak p95 is the maximum daily service p95, since a global percentile cannot be reconstructed here.
- Compare the last seven days with the previous seven (three vs three for the shortest filter). Rank by percentage-point change. A 0.5 point shift triggers a trend label, an illustrative threshold. Search rises from 0.84% to 2.70% in the last week. Check recent search deployments and dependencies before drawing conclusions.
- Date labels and service icons target this fixed export. With another iteration I would move anomaly resolution into an auditable ingestion step and compare each service against its own agreed objectives.

## Investigation workflow

Select **Custom dates** to isolate an incident. The error history runs left to right, one cell per day. Color boundaries are 0.5%, 1% and 2% error rate. These are display bands, separate from the change threshold. Open a service to see the exact daily counts, latency and cost. The link button copies the service, dates, metric and table view. Text search and column ordering stay local.

A trend requires two complete windows with traffic. The window length is half the selected days rounded down, capped at seven. Missing observations and insufficient history yield a dash. CSV exports include reported and expected coverage, with missing readings left blank. The API response is validated before rendering. A failed or malformed response offers a retry with the selection preserved.
