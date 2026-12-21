import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  CheckCircle2Icon,
  ClockIcon,
  ExternalLinkIcon,
  EyeIcon,
  HeartIcon,
  InfoIcon,
  Loader2Icon,
  MessageCircleIcon,
  Repeat2Icon,
  SparklesIcon,
  TableIcon,
  BarChart3Icon,
  XCircleIcon,
} from "lucide-react";
import api from "../api/axios";
import type { AnalyticsData } from "../types";
import { getErrorMessage } from "../utils/errors";
import { platformMeta, platformName } from "../utils/platforms";

const RANGES = [7, 30, 90] as const;
const fmt = (n: number) => n.toLocaleString();
const dayKey = (d: Date) => d.toLocaleDateString("en-CA");

type Bar = { key: string; label: string; value: number; tooltip: string };

/* ---------- Chart building blocks (one hue, thin marks, hover tooltips) ---------- */

function ChartCard({
  title,
  subtitle,
  table,
  children,
}: {
  title: string;
  subtitle?: string;
  table: { head: [string, string]; rows: [string, string][] };
  children: ReactNode;
}) {
  const [asTable, setAsTable] = useState(false);
  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-5">
      <div className="flex items-start gap-3 mb-4">
        <div>
          <h3 className="text-slate-900 text-sm font-medium">{title}</h3>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        <button
          type="button"
          onClick={() => setAsTable((v) => !v)}
          className="ml-auto inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 px-2 py-1 rounded-md hover:bg-slate-50"
          aria-pressed={asTable}
        >
          {asTable ? <BarChart3Icon className="size-3.5" /> : <TableIcon className="size-3.5" />}
          {asTable ? "Chart" : "Table"}
        </button>
      </div>
      {asTable ? (
        <div className="max-h-72 overflow-y-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 border-b border-slate-100">
                <th className="py-1.5 font-normal">{table.head[0]}</th>
                <th className="py-1.5 font-normal text-right">{table.head[1]}</th>
              </tr>
            </thead>
            <tbody>
              {table.rows.map(([a, b]) => (
                <tr key={a} className="border-b border-slate-50">
                  <td className="py-1.5 text-slate-700">{a}</td>
                  <td className="py-1.5 text-right tabular-nums text-slate-900">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        children
      )}
    </section>
  );
}

// Vertical bars. Each column is a full-height hover target; the bar has a 4px rounded top on the baseline.
function ColumnChart({ bars, labelEvery = 1, height = 180 }: { bars: Bar[]; labelEvery?: number; height?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...bars.map((b) => b.value));
  // A few round gridlines
  const step = max <= 4 ? 1 : Math.ceil(max / 4);
  const top = Math.ceil(max / step) * step;
  const ticks = Array.from({ length: Math.floor(top / step) + 1 }, (_, i) => i * step);

  return (
    <div className="flex gap-2 pt-3">
      {/* y axis */}
      <div className="relative w-6 shrink-0 text-[10px] text-slate-400 tabular-nums" style={{ height }}>
        {ticks.map((t) => (
          <span key={t} className="absolute right-0 -translate-y-1/2" style={{ bottom: `${(t / top) * 100}%` }}>
            {t}
          </span>
        ))}
      </div>
      <div className="flex-1 min-w-0">
        <div className="relative" style={{ height }}>
          {ticks.map((t) => (
            <div key={t} className="absolute inset-x-0 border-t border-slate-100" style={{ bottom: `${(t / top) * 100}%` }} />
          ))}
          <div className="absolute inset-0 flex items-end gap-[2px]" onMouseLeave={() => setHover(null)}>
            {bars.map((b, i) => (
              <div
                key={b.key}
                className="relative flex-1 h-full flex items-end cursor-default"
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                tabIndex={0}
                aria-label={b.tooltip}
              >
                <div
                  className={`w-full rounded-t-[4px] transition-colors ${hover === i ? "bg-rose-600" : "bg-rose-500"}`}
                  style={{ height: b.value ? `${(b.value / top) * 100}%` : 0, minHeight: b.value ? 3 : 0 }}
                />
                {hover === i && (
                  <div
                    className={`absolute bottom-full mb-2 z-10 whitespace-nowrap rounded-lg bg-slate-900 text-white text-xs px-2.5 py-1.5 shadow-lg pointer-events-none ${
                      i < bars.length / 4 ? "left-0" : i > (bars.length * 3) / 4 ? "right-0" : "left-1/2 -translate-x-1/2"
                    }`}
                  >
                    {b.tooltip}
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="absolute inset-x-0 bottom-0 border-t border-slate-300" />
        </div>
        {/* x labels */}
        <div className="flex gap-[2px] mt-1.5 text-[10px] text-slate-400">
          {bars.map((b, i) => (
            <div key={b.key} className="flex-1 text-center overflow-visible whitespace-nowrap">
              {i % labelEvery === 0 ? b.label : ""}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Horizontal ranked bars with direct labels (name + value), so no legend is needed
function RankBars({ rows, empty }: { rows: { key: string; label: ReactNode; value: number; note?: string }[]; empty: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  if (rows.length === 0) return <p className="py-10 text-center text-sm text-slate-400">{empty}</p>;
  return (
    <div className="space-y-3">
      {rows.map((r) => (
        <div key={r.key} title={r.note}>
          <div className="flex items-center justify-between text-sm mb-1">
            <span className="text-slate-700 flex items-center gap-2 min-w-0">{r.label}</span>
            <span className="tabular-nums text-slate-900">{fmt(r.value)}</span>
          </div>
          <div className="h-2 rounded-full bg-slate-100">
            <div className="h-2 rounded-full bg-rose-500" style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function Kpi({ icon: Icon, label, value, note }: { icon: React.ElementType; label: string; value: string; note?: string }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5">
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Icon className="size-4 text-slate-400" /> {label}
      </div>
      <div className="mt-2 text-3xl text-slate-900 tabular-nums">{value}</div>
      {note && <div className="mt-1 text-xs text-slate-500">{note}</div>}
    </div>
  );
}

/* ---------- Page ---------- */

function Analytics() {
  const [days, setDays] = useState<(typeof RANGES)[number]>(30);
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    api
      .get<AnalyticsData>("/api/analytics", { params: { days } })
      .then(({ data }) => {
        if (cancelled) return;
        setData(data);
        setError("");
      })
      .catch((e) => !cancelled && setError(getErrorMessage(e, "Could not load analytics")))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [days]);

  const published = useMemo(() => (data?.events ?? []).filter((e) => e.status === "published"), [data]);

  // Published per local day across the range
  const dailyBars: Bar[] = useMemo(() => {
    if (!data) return [];
    const counts = new Map<string, number>();
    for (const e of published) {
      const k = dayKey(new Date(e.at));
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
    const out: Bar[] = [];
    const end = new Date();
    for (let i = data.range.days - 1; i >= 0; i--) {
      const d = new Date(end.getFullYear(), end.getMonth(), end.getDate() - i);
      const k = dayKey(d);
      const v = counts.get(k) ?? 0;
      const long = d.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" });
      out.push({
        key: k,
        label: days === 7 ? d.toLocaleDateString([], { weekday: "short" }) : d.toLocaleDateString([], { day: "numeric", month: "short" }),
        value: v,
        tooltip: `${long}: ${v} post${v === 1 ? "" : "s"} published`,
      });
    }
    return out;
  }, [data, published, days]);

  // Hour of day (local time) the posts went out
  const hourBars: Bar[] = useMemo(() => {
    const counts = Array(24).fill(0);
    for (const e of published) counts[new Date(e.at).getHours()]++;
    return counts.map((v, h) => {
      const label = new Date(2000, 0, 1, h).toLocaleTimeString([], { hour: "numeric" });
      return { key: String(h), label, value: v, tooltip: `${label}: ${v} post${v === 1 ? "" : "s"}` };
    });
  }, [published]);

  const busiestHour = useMemo(() => {
    const best = hourBars.reduce((a, b) => (b.value > a.value ? b : a), { value: 0 } as Bar);
    return best.value > 0 ? best.label : null;
  }, [hourBars]);

  const platformRows = Object.entries(data?.byPlatform ?? {})
    .sort((a, b) => b[1] - a[1])
    .map(([id, v]) => {
      const meta = platformMeta(id);
      return {
        key: id,
        value: v,
        label: (
          <>
            {meta && <meta.icon className="size-3.5 text-slate-500 shrink-0" />} <span className="truncate">{platformName(id)}</span>
          </>
        ),
      };
    });
  const toneRows = Object.entries(data?.byTone ?? {})
    .sort((a, b) => b[1] - a[1])
    .map(([t, v]) => ({ key: t, label: <span>{t}</span>, value: v }));

  const t = data?.totals;
  const eng = data?.engagement;

  return (
    <div className="space-y-6">
      {/* Filter row */}
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h2 className="text-xl text-slate-900">Performance</h2>
          <p className="text-sm text-slate-500">How your posting and AI content are doing</p>
        </div>
        <div className="ml-auto flex rounded-lg border border-slate-200 bg-white p-0.5 text-sm" role="group" aria-label="Date range">
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={days === r}
              onClick={() => {
                if (r === days) return;
                setLoading(true);
                setDays(r);
              }}
              className={`px-3 py-1 rounded-md ${days === r ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50"}`}
            >
              {r} days
            </button>
          ))}
        </div>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 text-sm p-4">{error}</div>}

      {loading && !data ? (
        <div className="py-24 flex justify-center text-slate-400">
          <Loader2Icon className="size-6 animate-spin" />
        </div>
      ) : data && t ? (
        <div className={`space-y-6 transition-opacity ${loading ? "opacity-60" : ""}`}>
          {/* KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <Kpi icon={CheckCircle2Icon} label="Published" value={fmt(t.published)} note={`Last ${days} days`} />
            <Kpi
              icon={CheckCircle2Icon}
              label="Success rate"
              value={t.successRate === null ? "–" : `${Math.round(t.successRate * 100)}%`}
              note={t.published + t.failed ? `${t.published} of ${t.published + t.failed} went out` : "No posts yet"}
            />
            <Kpi icon={XCircleIcon} label="Failed" value={fmt(t.failed)} note={t.failed ? "See them in the calendar" : "All good"} />
            <Kpi icon={ClockIcon} label="Upcoming" value={fmt(t.upcoming)} note="In the queue" />
            <Kpi
              icon={SparklesIcon}
              label="AI generations"
              value={fmt(t.generations)}
              note={`${t.platformAwareGenerations} platform-aware`}
            />
          </div>

          {/* Engagement */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5">
            <h3 className="text-slate-900 text-sm font-medium mb-4">Engagement</h3>
            {eng?.available && eng.totals ? (
              <div className="space-y-5">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { icon: EyeIcon, label: "Impressions", v: eng.totals.impressions },
                    { icon: HeartIcon, label: "Likes", v: eng.totals.likes },
                    { icon: MessageCircleIcon, label: "Comments", v: eng.totals.comments },
                    { icon: Repeat2Icon, label: "Shares", v: eng.totals.shares },
                  ].map((m) => (
                    <div key={m.label} className="rounded-xl bg-slate-50 p-4">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <m.icon className="size-3.5" /> {m.label}
                      </div>
                      <div className="mt-1 text-2xl text-slate-900 tabular-nums">{fmt(m.v)}</div>
                    </div>
                  ))}
                </div>
                {eng.topPosts && eng.topPosts.length > 0 && (
                  <div>
                    <div className="text-xs text-slate-500 uppercase tracking-wider mb-2">Top posts</div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-left text-xs text-slate-500 border-b border-slate-100">
                            <th className="py-2 font-normal">Post</th>
                            <th className="py-2 font-normal text-right">Likes</th>
                            <th className="py-2 font-normal text-right">Comments</th>
                            <th className="py-2 font-normal text-right">Shares</th>
                            <th className="py-2 font-normal text-right">Impressions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {eng.topPosts.map((p) => {
                            const meta = p.platform ? platformMeta(p.platform) : undefined;
                            return (
                              <tr key={p.id} className="border-b border-slate-50">
                                <td className="py-2 pr-4 max-w-md">
                                  <div className="flex items-center gap-2">
                                    {meta && <meta.icon className="size-3.5 text-slate-500 shrink-0" />}
                                    <span className="truncate text-slate-700">{p.content || "(no text)"}</span>
                                    {p.url && (
                                      <a href={p.url} target="_blank" rel="noreferrer" aria-label="Open post" className="text-slate-400 hover:text-slate-700">
                                        <ExternalLinkIcon className="size-3.5" />
                                      </a>
                                    )}
                                  </div>
                                </td>
                                <td className="py-2 text-right tabular-nums">{fmt(p.likes)}</td>
                                <td className="py-2 text-right tabular-nums">{fmt(p.comments)}</td>
                                <td className="py-2 text-right tabular-nums">{fmt(p.shares)}</td>
                                <td className="py-2 text-right tabular-nums">{fmt(p.impressions)}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-start gap-2 text-sm text-slate-600 bg-slate-50 rounded-xl p-4">
                <InfoIcon className="size-4 mt-0.5 text-slate-400 shrink-0" />
                <span>
                  Likes, comments and impressions aren't available yet. {eng?.reason}
                </span>
              </div>
            )}
          </section>

          {/* Published per day */}
          <ChartCard
            title="Posts published per day"
            subtitle={`${fmt(t.published)} in the last ${days} days`}
            table={{ head: ["Day", "Published"], rows: dailyBars.filter((b) => b.value).map((b) => [b.tooltip.split(":")[0], String(b.value)]) }}
          >
            {t.published === 0 ? (
              <p className="py-16 text-center text-sm text-slate-400">Nothing published in this period yet.</p>
            ) : (
              <ColumnChart bars={dailyBars} labelEvery={days === 7 ? 1 : days === 30 ? 5 : 15} />
            )}
          </ChartCard>

          <div className="grid lg:grid-cols-2 gap-6">
            <ChartCard
              title="When your posts go out"
              subtitle={busiestHour ? `Busiest hour: ${busiestHour} (your local time)` : "Hour of day, your local time"}
              table={{ head: ["Hour", "Posts"], rows: hourBars.filter((b) => b.value).map((b) => [b.label, String(b.value)]) }}
            >
              {t.published === 0 ? (
                <p className="py-16 text-center text-sm text-slate-400">No data yet.</p>
              ) : (
                <ColumnChart bars={hourBars} labelEvery={6} height={150} />
              )}
            </ChartCard>

            <ChartCard
              title="Published by platform"
              subtitle="A post sent to 2 platforms counts once for each"
              table={{ head: ["Platform", "Posts"], rows: Object.entries(data.byPlatform).map(([k, v]) => [platformName(k), String(v)]) }}
            >
              <RankBars rows={platformRows} empty="No posts published yet." />
            </ChartCard>
          </div>

          <ChartCard
            title="AI generations by tone"
            subtitle="Which tones you use most in the AI Composer"
            table={{ head: ["Tone", "Generations"], rows: Object.entries(data.byTone).map(([k, v]) => [k, String(v)]) }}
          >
            <RankBars rows={toneRows} empty="No AI generations in this period." />
          </ChartCard>
        </div>
      ) : null}
    </div>
  );
}

export default Analytics;
