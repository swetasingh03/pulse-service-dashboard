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
  CalendarDays,
  Download,
  ChevronsUpDown,
  Search,
  ArrowUpRight,
  ChevronDown,
  Clock3,
  TriangleAlert,
  Sparkles,
  Globe,
  Shield,
  FileText,
  Bell,
  Image,
  CreditCard,
  BookOpen,
  X,
} from "lucide-react";
import { summary, compare } from "../analytics";
import Orbit from "./Orbit";
import "./style.css";
const metrics = ["requests", "rate", "latency", "cost"];
const titles = ["Requests", "Error rate", "Peak p95", "Cost"];
const colors = ["#45e2c1", "#ff827f", "#af96ff", "#63bcff"];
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
              stroke="#2a313d"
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
              labelFormatter={date}
              contentStyle={{
                background: "#141d29",
                border: "1px solid #394654",
                borderRadius: 10,
              }}
              formatter={(x) => [format(x, i), titles[i]]}
            />
          )}
          <Area
            type="monotone"
            dataKey={k}
            stroke={color}
            strokeWidth={mini ? 1.7 : 2.6}
            fill={"url(#" + id + ")"}
            dot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
function App({ rows }) {
  const [service, setService] = useState(""),
    [range, setRange] = useState(30),
    [index, setIndex] = useState(0),
    [query, setQuery] = useState(""),
    [sort, setSort] = useState(["rate", -1]);
  const modal = useRef();
  const names = Object.keys(serviceIcons).sort();
  const days = [...new Set(rows.map((r) => r.date))].slice(-range);
  const selected = rows.filter(
    (r) => days.includes(r.date) && (!service || service === r.service),
  );
  const daily = days.map((date) => ({
    date,
    ...summary(selected.filter((r) => r.date === date)),
  }));
  const totals = summary(selected);
  const services = names
    .filter((s) => !service || service === s)
    .map((name) => {
      const group = selected.filter((r) => r.service === name);
      return {
        name,
        region: group[0].region,
        ...summary(group),
        ...compare(group, days),
      };
    });
  const focus = services.reduce((a, b) => (a.delta > b.delta ? a : b));
  const alarm = focus.delta >= 0.5;
  const table = services
    .filter((s) => s.name.includes(query.trim().toLowerCase()))
    .sort(
      (a, b) =>
        sort[1] *
        (typeof a[sort[0]] === "number"
          ? a[sort[0]] - b[sort[0]]
          : a[sort[0]].localeCompare(b[sort[0]])),
    );
  function choose(name, i = index) {
    setService(name);
    setIndex(i);
    setQuery("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function download() {
    const csv = [
      "service,region,requests,errors,error_rate_pct,peak_p95_ms,known_cost_usd",
      ...table.map((r) =>
        [
          r.name,
          r.region,
          r.requests,
          r.errors,
          r.rate.toFixed(4),
          r.latency,
          r.cost,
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
            <Activity size={31} strokeWidth={3} />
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
          <span className="avatar">SS</span>
        </nav>
      </header>
      <main id="overview">
        <div className="row heading">
          <div>
            <h1>Service overview</h1>
            <span>
              {service || "8 services"} <em>•</em> {date(days[0])} –{" "}
              {date(days.at(-1))}, 2026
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
            <label>
              <CalendarDays />
              <select
                aria-label="Date range"
                value={range}
                onChange={(e) => setRange(+e.target.value)}
              >
                {[7, 14, 30].map((n) => (
                  <option key={n} value={n}>
                    Last {n} days
                  </option>
                ))}
              </select>
              <ChevronDown />
            </label>
          </div>
        </div>
        <section className="cards">
          {icons.map((Icon, i) => (
            <button
              key={i}
              className="card"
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
                {
                  [
                    num(totals.requests) + " requests",
                    num(totals.errors) + " errors",
                    "Highest daily p95",
                  ][i]
                }
              </small>
              <Chart mini data={daily} i={i} />
            </button>
          ))}
        </section>
        <section className="middle">
          <article>
            <div className="row">
              <h2>Usage trends</h2>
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
            <Chart data={daily} i={index} />
          </article>
          <aside>
            <Orbit />
            <strong>
              <Sparkles />
              Priority insight
            </strong>
            <div className="insight">
              <h2>
                {focus.name} {alarm ? "needs attention" : "error trend"}
              </h2>
              <p>
                Error rate {focus.delta > 0 ? "rose" : "fell"} from{" "}
                <b>{format(focus.before.rate, 1)}</b> to{" "}
                <b>{format(focus.recent.rate, 1)}</b> over the last {focus.n}{" "}
                days compared with the previous {focus.n}.
              </p>
              <button onClick={() => choose(service ? "" : focus.name, 1)}>
                {service ? "View all services" : "Inspect " + focus.name}
                <ArrowUpRight />
              </button>
            </div>
          </aside>
        </section>
        <article id="services">
          <div className="row">
            <h2>
              Service breakdown <small>{table.length}</small>
            </h2>
            <div className="filters">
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
              <button
                className="export"
                disabled={!table.length}
                onClick={download}
              >
                <Download />
                Export CSV
              </button>
            </div>
          </div>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {["name", "region", ...metrics, "delta"].map((k, i) => (
                    <th key={k}>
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
                </tr>
              </thead>
              <tbody>
                {table.map((r) => {
                  const Icon = serviceIcons[r.name];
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
                        <span className={r.delta >= 0.5 ? "red" : "green"}>
                          {r.delta >= 0.5
                            ? "● Rising"
                            : r.delta <= -0.5
                              ? "● Falling"
                              : "● Stable"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {!table.length && (
            <p>
              No matching services.{" "}
              <button onClick={() => choose("")}>Clear filters</button>
            </p>
          )}
          <footer>
            Trend compares the last {focus.n} days with the preceding {focus.n}.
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
    const rows =
      window.previewData ?? (await fetch("/api/usage").then((r) => r.json()));
    root.render(<App rows={rows} />);
  } catch {
    root.render(
      <main>
        Unable to load service data.{" "}
        <button onClick={() => location.reload()}>Retry</button>
      </main>,
    );
  }
}
start();
