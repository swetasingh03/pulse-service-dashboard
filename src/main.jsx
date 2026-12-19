import React, { useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Area,
  AreaChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Activity,
  LayoutGrid,
  Layers,
  Database,
  Boxes,
  Link2,
  Check,
  Download,
  ChevronsUpDown,
  Search,
  ChevronDown,
  Clock3,
  TriangleAlert,
  Moon,
  Sun,
  ArrowRight,
  Globe,
  Shield,
  FileText,
  Bell,
  Image,
  CreditCard,
  BookOpen,
  X,
} from "lucide-react";
import DateFilter from "./DateFilter";
import { summary, compare, validSnapshot } from "../analytics";

import "./style.css";
const metrics = ["requests", "rate", "latency", "cost"];
const titles = ["Requests", "Error rate", "Peak p95", "Cost"];
const colors = ["var(--blue)", "var(--red)", "var(--purple)", "var(--green)"];
const icons = [Activity, TriangleAlert, Clock3];
const serviceIcons = {
  search: Search,
  "web-gateway": Globe,
  "auth-api": Shield,
  reports: FileText,
  notifications: Bell,
  "media-resize": Image,
  "payments-api": CreditCard,
  ledger: BookOpen,
};
const num = (x) => x.toLocaleString("en-US");
const compact = (x) =>
  Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(x);
const format = (x, i, short = false) =>
  x == null
    ? "—"
    : [
        short ? compact(x) : num(x),
        x.toFixed(2) + "%",
        num(x) + " ms",
        "$" + x.toLocaleString("en-US", { minimumFractionDigits: 2 }),
      ][i];
const date = (d) => "Oct " + Number(d.slice(-2));
function Chart({ data, i, mini = false }) {
  const k = metrics[i],
    color = colors[i],
    id = (mini ? "mini" : "full") + i;
  return (
    <div className={mini ? "spark" : "plot"}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 8, bottom: 0, left: 0, right: mini ? 0 : 18 }}
        >
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor={color} stopOpacity=".34" />
              <stop offset="100%" stopColor={color} stopOpacity=".01" />
            </linearGradient>
          </defs>
          {!mini && (
            <CartesianGrid
              vertical={false}
              stroke="var(--line)"
              strokeDasharray="4 5"
            />
          )}
          <YAxis
            hide={mini}
            width={60}
            domain={mini ? ["dataMin", "dataMax"] : [0, "auto"]}
            tickFormatter={(x) =>
              i === 1 ? x + "%" : (i === 3 ? "$" : "") + compact(x)
            }
            axisLine={false}
            tickLine={false}
          />
          {!mini && (
            <XAxis
              dataKey="date"
              tickFormatter={date}
              minTickGap={32}
              tickMargin={12}
              axisLine={false}
              tickLine={false}
            />
          )}
          {!mini && (
            <Tooltip
              cursor={{ stroke: "#818797", strokeDasharray: "4 4" }}
              labelFormatter={(x) => (x ? date(x) : "")}
              contentStyle={{
                background: "var(--panel)",
                border: "1px solid var(--line)",
                borderRadius: 10,
              }}
              formatter={(x) => [format(x, i), titles[i]]}
            />
          )}
          <Area
            type="linear"
            dataKey={k}
            stroke={color}
            strokeWidth={mini ? 1.7 : 2.6}
            fill={"url(#" + id + ")"}
            dot={!mini && data.length <= 10 ? { r: 3, fill: color } : false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
function ThemeSwitch() {
  const [dark, setDark] = useState(
    document.documentElement.dataset.theme === "dark",
  );
  const label = dark ? "Switch to light theme" : "Switch to dark theme";
  return (
    <button
      className="theme"
      title={label}
      aria-label={label}
      onClick={() => {
        const theme = dark ? "light" : "dark";
        document.documentElement.dataset.theme = theme;
        setDark(!dark);
        try {
          localStorage.setItem("pulse-theme", theme);
        } catch {}
      }}
    >
      {dark ? <Sun /> : <Moon />}
    </button>
  );
}

function Review({ focus, days, service, choose }) {
  const { name, n, recent, before, delta } = focus;
  if (delta == null)
    return (
      <aside>
        <strong>
          <Activity />
          Coverage
        </strong>
        <h2>{name}</h2>
        <p>
          {!n
            ? "Select at least two dates to compare error rates."
            : "A comparison needs two complete periods with traffic. Missing days are excluded from totals."}
        </p>
        <p>
          {focus.count} of {days.length} days reported.
        </p>
        <button onClick={() => choose(service ? "" : name, 1)}>
          {service ? "Back to all services" : "Inspect " + name}
          <ArrowRight />
        </button>
      </aside>
    );
  const rising = delta >= 0.5;
  const windows = [days.slice(-2 * n, -n), days.slice(-n)];
  return (
    <aside>
      <strong className={rising ? "alert" : ""}>
        {rising ? <TriangleAlert /> : <Activity />}
        {rising ? "Needs attention" : "Error comparison"}
      </strong>
      <h2>{name}</h2>
      <p>
        {rising
          ? "Error rate rose by " +
            delta.toFixed(2) +
            " percentage points. Check recent releases and upstream errors."
          : Math.abs(delta) < 0.5
            ? "Error rate stayed within 0.5 percentage points of the prior period."
            : "Error rate fell by " +
              Math.abs(delta).toFixed(2) +
              " percentage points."}
      </p>
      {[before, recent].map((stats, i) => (
        <div className="bar" key={i}>
          <div className="row">
            <span>
              {date(windows[i][0])} – {date(windows[i].at(-1))}
            </span>
            <b>{format(stats.rate, 1)}</b>
          </div>
          <div className="track">
            <div
              style={{
                width:
                  (100 * stats.rate) /
                    Math.max(recent.rate, before.rate, 0.001) +
                  "%",
                background: i
                  ? rising
                    ? "var(--red)"
                    : "var(--blue)"
                  : "var(--neutral)",
              }}
            />
          </div>
        </div>
      ))}
      <button onClick={() => choose(service ? "" : name, 1)}>
        {service ? "Back to all services" : "Inspect " + name}
        <ArrowRight />
      </button>
    </aside>
  );
}
function HistoryStrip({ rows, days, name }) {
  return (
    <div className="history" aria-label={name + " daily error rates"}>
      {days.map((day) => {
        const { rate } = summary(
          rows.filter((r) => r.service === name && r.date === day),
        );
        return (
          <span
            key={day}
            title={date(day) + " · " + format(rate, 1)}
            style={{
              background:
                rate == null
                  ? "var(--line)"
                  : rate >= 2
                    ? "var(--red)"
                    : rate >= 1
                      ? "#e69c37"
                      : rate >= 0.5
                        ? "var(--blue)"
                        : "color-mix(in srgb,var(--blue) 32%,var(--panel))",
            }}
          />
        );
      })}
    </div>
  );
}
function App({ rows }) {
  const dates = [...new Set(rows.map((r) => r.date))].sort();
  const names = [...new Set(rows.map((r) => r.service))].sort();
  const params = new URLSearchParams(location.search);
  const start = params.get("from"),
    end = params.get("to");
  const initial = dates.includes(start) && dates.includes(end) && start <= end;
  const [custom, setCustom] = useState(initial ? [start, end] : null);
  const [copied, setCopied] = useState("");
  const [detail, setDetail] = useState(params.get("view") === "daily");
  const [service, setService] = useState(
      names.includes(params.get("service")) ? params.get("service") : "",
    ),
    [range, setRange] = useState(
      initial
        ? 0
        : [7, 14, 30].includes(+params.get("days"))
          ? +params.get("days")
          : 30,
    ),
    [index, setIndex] = useState(
      metrics.includes(params.get("metric"))
        ? metrics.indexOf(params.get("metric"))
        : 1,
    ),
    [query, setQuery] = useState(""),
    [sort, setSort] = useState(["rate", -1]);
  const modal = useRef();
  const days = range
    ? dates.slice(-range)
    : dates.filter((d) => d >= custom[0] && d <= custom[1]);
  function apply(n, from, to) {
    setRange(n);
    setCustom(n ? null : [from, to]);
  }
  React.useEffect(() => {
    const url = new URL(location.href);
    url.search = "";
    if (detail) url.searchParams.set("view", "daily");
    if (service) url.searchParams.set("service", service);
    if (!range) {
      url.searchParams.set("from", custom[0]);
      url.searchParams.set("to", custom[1]);
    } else if (range !== 30) url.searchParams.set("days", range);
    if (index !== 1) url.searchParams.set("metric", metrics[index]);
    history.replaceState(null, "", url);
    setCopied("");
  }, [service, range, custom, index, detail]);
  async function share() {
    try {
      await navigator.clipboard.writeText(location.href.split("#")[0]);
      setCopied("Link copied");
    } catch {
      setCopied("Copy URL from address bar");
    }
    setTimeout(() => setCopied(""), 2400);
  }
  const selected = rows.filter(
    (r) => days.includes(r.date) && (!service || service === r.service),
  );
  const daily = days.map((date) => ({
    date,
    reported: selected.filter((r) => r.date === date).length,
    ...summary(selected.filter((r) => r.date === date)),
  }));
  const totals = summary(selected);
  const services = names
    .filter((s) => !service || service === s)
    .map((name) => {
      const group = selected.filter((r) => r.service === name);
      return {
        name,
        count: group.length,
        region: rows.find((r) => r.service === name).region,
        ...summary(group),
        ...compare(group, days),
      };
    });
  const focus = services.reduce((a, b) =>
    (a.delta ?? -Infinity) >= (b.delta ?? -Infinity) ? a : b,
  );

  const table = services
    .filter((s) => s.name.includes(query.trim().toLowerCase()))
    .sort((a, b) =>
      a[sort[0]] == null
        ? b[sort[0]] == null
          ? 0
          : 1
        : b[sort[0]] == null
          ? -1
          : sort[1] *
            (typeof a[sort[0]] === "number"
              ? a[sort[0]] - b[sort[0]]
              : a[sort[0]].localeCompare(b[sort[0]])),
    );
  function choose(name, i = index) {
    setService(name);
    setDetail(Boolean(name));
    setIndex(i);
    setQuery("");
    window.scrollTo({ top: 0, behavior: "auto" });
  }
  function download() {
    const csv = detail
      ? [
          "date,service,requests,errors,error_rate_pct,peak_p95_ms,known_cost_usd,services_reported,services_expected",
          ...daily
            .slice()
            .reverse()
            .map((r) =>
              [
                r.date,
                service || "all",
                r.requests,
                r.requests == null ? null : r.errors,
                r.rate?.toFixed(4),
                r.latency,
                r.cost,
                r.reported,
                services.length,
              ].join(","),
            ),
        ].join("\n")
      : [
          "service,region,requests,errors,error_rate_pct,peak_p95_ms,known_cost_usd,days_reported,days_expected",
          ...table.map((r) =>
            [
              r.name,
              r.region,
              r.requests,
              r.requests == null ? null : r.errors,
              r.rate?.toFixed(4),
              r.latency,
              r.cost,
              r.count,
              days.length,
            ].join(","),
          ),
        ].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "pulse-" + days[0] + "-to-" + days.at(-1) + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  return (
    <>
      <header>
        <nav>
          <strong>
            <i className="brand">
              <Activity size={23} strokeWidth={2.5} />
            </i>
            Pulse
          </strong>
          <a href="#overview">
            <LayoutGrid />
            Overview
          </a>
          <a href="#services">
            <Layers />
            Services
          </a>
          <button onClick={() => modal.current.showModal()}>
            <Database />
            Data quality
          </button>
          <ThemeSwitch />
        </nav>
      </header>
      <main id="overview">
        <div className="row heading">
          <div>
            <h1>{service || "Service overview"}</h1>
            <span>
              {service ? focus.region : names.length + " services"} <em>•</em>{" "}
              {date(days[0])} – {date(days.at(-1))}, 2026
            </span>
          </div>
          <div className="filters">
            <label>
              <Boxes />
              <select
                aria-label="Service"
                value={service}
                onChange={(e) => choose(e.target.value)}
              >
                <option value="">All services</option>
                {names.map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
              <ChevronDown />
            </label>
            <DateFilter {...{ dates, days, range, apply }} />
            <button
              className="theme share"
              aria-label="Copy filtered link"
              title="Copy filtered link"
              onClick={share}
            >
              {copied === "Link copied" ? <Check /> : <Link2 />}
            </button>
            {copied && (
              <span className="toast" role="status">
                {copied}
              </span>
            )}
          </div>
        </div>
        <section className="cards">
          {icons.map((Icon, i) => (
            <button
              key={i}
              className="card"
              aria-pressed={i === index}
              style={{ "--accent": colors[i] }}
              onClick={() => setIndex(i)}
            >
              <span>
                <i>
                  <Icon />
                </i>
                {["Total requests", "Error rate", "Peak p95 latency"][i]}
              </span>
              <b>{format(totals[metrics[i]], i, true)}</b>
              <small>
                {totals[metrics[i]] == null
                  ? "No reading"
                  : [
                      compact(
                        Math.round(
                          totals.requests /
                            daily.filter((d) => d.requests != null).length,
                        ),
                      ) + " per reported day",
                      num(totals.errors) + " errors",
                      "Peak on " +
                        date(
                          daily.find((d) => d.latency === totals.latency).date,
                        ),
                    ][i]}
              </small>
              <Chart mini data={daily} i={i} />
            </button>
          ))}
        </section>
        <section className="middle">
          <article>
            <div className="row">
              <h2>Daily trends</h2>
              <div className="tabs">
                {titles.map((t, i) => (
                  <button
                    key={t}
                    aria-pressed={i === index}
                    onClick={() => setIndex(i)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            {days.length === 1 ||
            daily.every((d) => d[metrics[index]] == null) ? (
              <div className="single">
                <h2>{format(totals[metrics[index]], index)}</h2>
                <p>
                  {totals[metrics[index]] == null
                    ? "No reading for this selection."
                    : "Select more dates to see the trend."}
                </p>
              </div>
            ) : (
              <Chart data={daily} i={index} />
            )}
            <div className="caption">
              <span style={{ background: colors[index] }} />
              {titles[index]} · {service || "All services"}
              {index === 2 ? " (ms)" : index === 3 ? " (USD)" : ""}
              {selected.length < services.length * days.length ||
              (index === 3 && selected.some((r) => r.cost_usd == null)) ||
              (index === 2 && selected.some((r) => r.p95_ms == null)) ? (
                <button onClick={() => modal.current.showModal()}>
                  {selected.length < services.length * days.length
                    ? selected.length +
                      " of " +
                      services.length * days.length +
                      " records · See notes"
                    : "Partial data · See notes"}
                </button>
              ) : null}
            </div>
          </article>
          <Review {...{ focus, days, service, choose }} />
        </section>
        <article id="services">
          <div className="row">
            <h2>
              {detail ? "Daily breakdown" : "Service breakdown"}{" "}
              <small>{detail ? daily.length : table.length}</small>
            </h2>
            <div className="filters">
              <div className="tabs">
                <button aria-pressed={!detail} onClick={() => setDetail(false)}>
                  Services
                </button>
                <button aria-pressed={detail} onClick={() => setDetail(true)}>
                  By day
                </button>
              </div>
              {!detail && (
                <label>
                  <Search />
                  <input
                    type="search"
                    placeholder="Search services"
                    aria-label="Search services"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
              )}
              <button
                className="export"
                disabled={!detail && !table.length}
                onClick={download}
              >
                <Download />
                Export CSV
              </button>
            </div>
          </div>
          <div className="scroll">
            {detail ? (
              <table className="daily">
                <thead>
                  <tr>
                    {[
                      "Day",
                      "Errors",
                      "Requests",
                      "Error rate",
                      "Peak p95",
                      "Cost",
                    ].map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {daily
                    .slice()
                    .reverse()
                    .map((d) => (
                      <tr key={d.date}>
                        <td>
                          {date(d.date)}
                          {d.reported < services.length && (
                            <small className="partial">
                              {" "}
                              · {d.reported}/{services.length}
                            </small>
                          )}
                        </td>
                        <td>{d.requests == null ? "—" : num(d.errors)}</td>
                        {metrics.map((key, i) => (
                          <td key={key}>{format(d[key], i)}</td>
                        ))}
                      </tr>
                    ))}
                </tbody>
              </table>
            ) : (
              <table>
                <thead>
                  <tr>
                    {["name", "region", ...metrics, "delta"].map((k, i) => (
                      <th
                        key={k}
                        aria-sort={
                          sort[0] === k
                            ? sort[1] > 0
                              ? "ascending"
                              : "descending"
                            : "none"
                        }
                      >
                        <button
                          onClick={() =>
                            setSort([k, k === sort[0] ? -sort[1] : -1])
                          }
                        >
                          {["Service", "Region", ...titles, "Error trend"][i]}
                          {sort[0] === k ? (
                            sort[1] > 0 ? (
                              "↑"
                            ) : (
                              "↓"
                            )
                          ) : (
                            <ChevronsUpDown size={13} />
                          )}
                        </button>
                      </th>
                    ))}
                    <th>Error history</th>
                  </tr>
                </thead>
                <tbody>
                  {table.map((r) => {
                    const Icon = serviceIcons[r.name] ?? Boxes;
                    return (
                      <tr key={r.name}>
                        <td>
                          <button onClick={() => choose(r.name)}>
                            <i>
                              <Icon />
                            </i>
                            {r.name}
                          </button>
                        </td>
                        <td>{r.region}</td>
                        {metrics.map((k, i) => (
                          <td key={k}>{format(r[k], i)}</td>
                        ))}
                        <td>
                          <span
                            className={
                              r.delta == null
                                ? ""
                                : r.delta >= 0.5
                                  ? "red"
                                  : "green"
                            }
                          >
                            {r.delta == null
                              ? "—"
                              : r.delta >= 0.5
                                ? "● Rising"
                                : r.delta <= -0.5
                                  ? "● Falling"
                                  : "● Stable"}
                          </span>
                        </td>
                        <td>
                          <HistoryStrip
                            rows={selected}
                            days={days}
                            name={r.name}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
          {!detail && !table.length && (
            <p>
              No matching services.{" "}
              <button onClick={() => setQuery("")}>Clear search</button>
            </p>
          )}
          <footer>
            {!detail && (
              <div className="legend">
                Daily error rate <span>Below 0.5%</span>
                <span>0.5–1%</span>
                <span>1–2%</span>
                <span>2%+</span> · Oldest to newest
              </div>
            )}
            {detail
              ? "Newest dates first. Missing readings appear as a dash."
              : focus.n
                ? "Trend compares the last " +
                  focus.n +
                  " days with the preceding " +
                  focus.n +
                  "."
                : "Select more dates to compare trends."}{" "}
            Costs exclude unverified entries.{" "}
            <button onClick={() => modal.current.showModal()}>
              See data notes
            </button>
          </footer>
        </article>
      </main>
      <dialog ref={modal}>
        <div className="row">
          <h2>Data quality</h2>
          <button aria-label="Close" onClick={() => modal.current.close()}>
            <X />
          </button>
        </div>
        <p>
          239 of 241 records used. October 12 had an exact payments-api
          duplicate. October 19 had a conflicting Payments-API entry alongside
          payments-api. We excluded the extra record and left the missing
          web-gateway day blank. Totals for that window are partial.
        </p>
        <p>
          Two missing p95 values (media-resize on Oct 5 and auth-api on Oct 15)
          are gaps. Peak p95 is the highest reported daily service p95. The
          negative search cost on Oct 9 is excluded pending verification of a
          possible credit.
        </p>
        <p>
          Error rate divides total errors by total requests. A movement of at
          least 0.5 percentage points counts as rising or falling. The insight
          highlights the largest increase or smallest decline. The 7-day filter
          compares two 3-day windows.
        </p>
      </dialog>
    </>
  );
}
const root = createRoot(document.getElementById("root"));
async function start() {
  try {
    const rows = await fetch("/api/usage", {
      signal: AbortSignal.timeout(12000),
    }).then((r) => {
      if (!r.ok) throw Error("Usage unavailable");
      return r.json();
    });
    if (!validSnapshot(rows)) throw Error("Empty dataset");
    root.render(<App rows={rows} />);
  } catch {
    root.render(
      <main role="alert">
        <article>
          <h2>Couldn’t load service data</h2>
          <p>
            Check your connection and try again. Your filters are saved in the
            URL.
          </p>
          <button onClick={() => location.reload()}>Retry</button>
        </article>
      </main>,
    );
  }
}
start();
