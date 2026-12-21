import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  CheckCircle2Icon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  GripVerticalIcon,
  Loader2Icon,
  PlusIcon,
  Trash2Icon,
  XCircleIcon,
  XIcon,
} from "lucide-react";
import api from "../api/axios";
import type { Post } from "../types";
import { getErrorMessage } from "../utils/errors";
import { platformMeta, platformName, textFor } from "../utils/platforms";

type View = "month" | "week";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// Local-time date key, e.g. 2026-12-21
const dayKey = (d: Date) => d.toLocaleDateString("en-CA");
const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
// Monday-based week start
const startOfWeek = (d: Date) => {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
};
const timeLabel = (iso: string) =>
  new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }).replace(/\s?([AP])M$/i, (_, x) => x.toLowerCase() + "m");
// Value for <input type="datetime-local"> in local time
const toLocalInput = (iso: string) => {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const STATUS = {
  scheduled: { label: "Scheduled", icon: ClockIcon, chip: "bg-sky-50 text-sky-900 border-sky-200 hover:border-sky-400", badge: "bg-sky-50 text-sky-800 border-sky-200" },
  published: { label: "Published", icon: CheckCircle2Icon, chip: "bg-emerald-50 text-emerald-900 border-emerald-200 hover:border-emerald-400", badge: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  failed: { label: "Failed", icon: XCircleIcon, chip: "bg-red-50 text-red-900 border-red-200 hover:border-red-400", badge: "bg-red-50 text-red-800 border-red-200" },
  draft: { label: "Draft", icon: ClockIcon, chip: "bg-slate-50 text-slate-800 border-slate-200", badge: "bg-slate-50 text-slate-700 border-slate-200" },
} as const;

const inPast = (d: Date) => d.getTime() <= Date.now();

const canMove = (p: Post) => p.status === "scheduled" || p.status === "failed";

function PostChip({
  post,
  compact,
  onOpen,
  onDragStart,
}: {
  post: Post;
  compact?: boolean;
  onOpen: (p: Post) => void;
  onDragStart: (p: Post | null) => void;
}) {
  const s = STATUS[post.status];
  const movable = canMove(post);
  return (
    <button
      type="button"
      draggable={movable}
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", post._id);
        e.dataTransfer.effectAllowed = "move";
        onDragStart(post);
      }}
      onDragEnd={() => onDragStart(null)}
      onClick={(e) => {
        e.stopPropagation();
        onOpen(post);
      }}
      title={`${s.label} · ${timeLabel(post.scheduledFor)}${movable ? " · drag to reschedule" : ""}`}
      className={`group/chip w-full text-left rounded-md border px-1.5 py-1 text-[11px] leading-tight transition-colors ${s.chip} ${
        movable ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"
      }`}
    >
      <div className="flex items-center gap-1">
        <s.icon className="size-3 shrink-0" aria-label={s.label} />
        <span className="font-medium tabular-nums whitespace-nowrap">{timeLabel(post.scheduledFor)}</span>
        <span className="ml-auto hidden lg:flex items-center gap-0.5 opacity-70 min-w-0 overflow-hidden">
          {post.platforms.slice(0, 3).map((pl) => {
            const meta = platformMeta(pl);
            return meta ? <meta.icon key={pl} className="size-2.5" /> : null;
          })}
        </span>
        {movable && <GripVerticalIcon className="size-3 opacity-0 group-hover/chip:opacity-50 shrink-0" />}
      </div>
      {!compact && <p className="mt-0.5 line-clamp-2 opacity-80">{post.content}</p>}
    </button>
  );
}

function PostModal({
  post,
  onClose,
  onSaved,
  onDeleted,
}: {
  post: Post;
  onClose: () => void;
  onSaved: (p: Post) => void;
  onDeleted: (id: string) => void;
}) {
  // A post whose time has passed (e.g. failed) suggests the same time tomorrow-or-later instead
  const [when, setWhen] = useState(() => {
    const d = new Date(post.scheduledFor);
    while (inPast(d)) d.setDate(d.getDate() + 1);
    return toLocalInput(d.toISOString());
  });
  const [tab, setTab] = useState(post.platforms[0]);
  const [busy, setBusy] = useState<"save" | "delete" | null>(null);
  const s = STATUS[post.status];
  const editable = canMove(post);
  const tailored = !!post.platformContent && Object.keys(post.platformContent).length > 0;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const save = async () => {
    const date = new Date(when);
    if (isNaN(date.getTime()) || inPast(date)) {
      toast.error("Pick a date and time in the future.");
      return;
    }
    setBusy("save");
    try {
      const { data } = await api.patch<Post>(`/api/posts/${post._id}`, { scheduledFor: date.toISOString() });
      onSaved(data);
      toast.success("Post rescheduled");
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not reschedule"));
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    if (!window.confirm("Delete this post?")) return;
    setBusy("delete");
    try {
      await api.delete(`/api/posts/${post._id}`);
      onDeleted(post._id);
      toast.success("Post deleted");
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not delete post"));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100">
          <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border ${s.badge}`}>
            <s.icon className="size-3.5" /> {s.label}
          </span>
          <span className="text-sm text-slate-500">
            {new Date(post.scheduledFor).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}
          </span>
          <button type="button" aria-label="Close" onClick={onClose} className="ml-auto p-1.5 rounded-full hover:bg-slate-100 text-slate-400">
            <XIcon className="size-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto">
          {/* Per-platform text when the post is platform-aware */}
          {tailored && (
            <div className="flex flex-wrap gap-1.5">
              {post.platforms.map((pl) => {
                const meta = platformMeta(pl);
                return (
                  <button
                    key={pl}
                    type="button"
                    onClick={() => setTab(pl)}
                    className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border ${
                      tab === pl ? "bg-slate-900 text-white border-slate-900" : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {meta && <meta.icon className="size-3" />} {platformName(pl)}
                  </button>
                );
              })}
            </div>
          )}
          <p className="text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">{tailored ? textFor(post, tab) : post.content}</p>

          {post.mediaUrl &&
            (post.mediaType === "video" ? (
              <video src={post.mediaUrl} controls className="w-full rounded-xl border border-slate-200" />
            ) : (
              <img src={post.mediaUrl} alt="" className="w-full rounded-xl border border-slate-200 object-cover max-h-72" />
            ))}

          {!tailored && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              Platforms:
              {post.platforms.map((pl) => {
                const meta = platformMeta(pl);
                return meta ? <meta.icon key={pl} className="size-3.5" aria-label={meta.name} /> : null;
              })}
            </div>
          )}

          {post.status === "failed" && (
            <div className="text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg p-3">
              <strong className="font-medium">Why it failed:</strong> {post.error || "Unknown error"}
              <div className="text-xs text-red-600 mt-1">Pick a new time below to queue it again.</div>
            </div>
          )}

          {editable && (
            <div>
              <label htmlFor="when" className="block text-xs text-slate-500 uppercase tracking-wider mb-2">
                Reschedule to
              </label>
              <input
                id="when"
                type="datetime-local"
                value={when}
                min={toLocalInput(new Date().toISOString())}
                onChange={(e) => setWhen(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 outline-none focus:border-red-300"
              />
            </div>
          )}
        </div>

        {editable && (
          <div className="flex gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50/50">
            <button
              type="button"
              onClick={remove}
              disabled={busy !== null}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              {busy === "delete" ? <Loader2Icon className="size-4 animate-spin" /> : <Trash2Icon className="size-4" />} Delete
            </button>
            <button
              type="button"
              onClick={save}
              disabled={busy !== null || (post.status === "scheduled" && when === toLocalInput(post.scheduledFor))}
              className="ml-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-red-500 hover:bg-red-600 text-white text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {busy === "save" && <Loader2Icon className="size-4 animate-spin" />} Save time
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function CalendarPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState<View>(() => (window.innerWidth < 768 ? "week" : "month"));
  const [cursor, setCursor] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState(() => dayKey(new Date()));
  const [activePost, setActivePost] = useState<Post | null>(null);
  const [dragging, setDragging] = useState<Post | null>(null);
  const [dropTarget, setDropTarget] = useState<string | null>(null);

  // Load posts, then refresh every 30s so statuses stay current
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const { data } = await api.get<Post[]>("/api/posts");
        setPosts(data);
      } catch (error) {
        console.log("Could not load posts:", getErrorMessage(error));
      } finally {
        setLoaded(true);
      }
    };
    fetchPosts();
    const interval = setInterval(fetchPosts, 30000);
    return () => clearInterval(interval);
  }, []);

  const byDay = useMemo(() => {
    const map = new Map<string, Post[]>();
    for (const p of posts) {
      const k = dayKey(new Date(p.scheduledFor));
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(p);
    }
    for (const list of map.values()) list.sort((a, b) => +new Date(a.scheduledFor) - +new Date(b.scheduledFor));
    return map;
  }, [posts]);

  const days = useMemo(() => {
    if (view === "week") {
      const start = startOfWeek(cursor);
      return Array.from({ length: 7 }, (_, i) => addDays(start, i));
    }
    const start = startOfWeek(new Date(cursor.getFullYear(), cursor.getMonth(), 1));
    return Array.from({ length: 42 }, (_, i) => addDays(start, i));
  }, [cursor, view]);

  const title =
    view === "month"
      ? cursor.toLocaleDateString([], { month: "long", year: "numeric" })
      : `${days[0].toLocaleDateString([], { day: "numeric", month: "short" })} – ${days[6].toLocaleDateString([], {
          day: "numeric",
          month: "short",
          year: "numeric",
        })}`;

  const shift = (dir: -1 | 1) =>
    setCursor((c) => (view === "month" ? new Date(c.getFullYear(), c.getMonth() + dir, 1) : addDays(c, 7 * dir)));
  const goToday = () => {
    setCursor(new Date());
    setSelectedDay(dayKey(new Date()));
  };

  const todayKey = dayKey(new Date());

  // Drop: same time of day, new date
  const moveTo = async (post: Post, targetKey: string) => {
    const old = new Date(post.scheduledFor);
    const [y, m, d] = targetKey.split("-").map(Number);
    const next = new Date(y, m - 1, d, old.getHours(), old.getMinutes());
    if (dayKey(old) === targetKey) return;
    if (inPast(next)) {
      toast.error("That time has already passed. Pick a later day.");
      return;
    }
    const before = posts;
    setPosts((list) =>
      list.map((p) => (p._id === post._id ? { ...p, scheduledFor: next.toISOString(), status: "scheduled" } : p))
    );
    try {
      const { data } = await api.patch<Post>(`/api/posts/${post._id}`, { scheduledFor: next.toISOString() });
      setPosts((list) => list.map((p) => (p._id === data._id ? data : p)));
      toast.success(`Moved to ${next.toLocaleString([], { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}`);
    } catch (error) {
      setPosts(before);
      toast.error(getErrorMessage(error, "Could not reschedule"));
    }
  };

  const selectedPosts = byDay.get(selectedDay) ?? [];
  const counts = {
    scheduled: posts.filter((p) => p.status === "scheduled").length,
    published: posts.filter((p) => p.status === "published").length,
    failed: posts.filter((p) => p.status === "failed").length,
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1">
          <button type="button" aria-label="Previous" onClick={() => shift(-1)} className="p-2 rounded-lg hover:bg-white border border-transparent hover:border-slate-200 text-slate-600">
            <ChevronLeftIcon className="size-5" />
          </button>
          <button type="button" aria-label="Next" onClick={() => shift(1)} className="p-2 rounded-lg hover:bg-white border border-transparent hover:border-slate-200 text-slate-600">
            <ChevronRightIcon className="size-5" />
          </button>
        </div>
        <h2 className="text-lg sm:text-xl text-slate-900 min-w-0">{title}</h2>
        <button type="button" onClick={goToday} className="text-sm px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50">
          Today
        </button>

        <div className="ml-auto flex items-center gap-3">
          <div className="hidden lg:flex items-center gap-3 text-xs text-slate-500">
            {(["scheduled", "published", "failed"] as const).map((k) => {
              const s = STATUS[k];
              return (
                <span key={k} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border ${s.badge}`}>
                  <s.icon className="size-3" /> {s.label} <span className="tabular-nums">{counts[k]}</span>
                </span>
              );
            })}
          </div>
          <div className="flex rounded-lg border border-slate-200 bg-white p-0.5 text-sm">
            {(["month", "week"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={`px-3 py-1 rounded-md capitalize ${view === v ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50"}`}
              >
                {v}
              </button>
            ))}
          </div>
          <Link
            to={`/schedular?date=${selectedDay >= todayKey ? selectedDay : todayKey}`}
            className="inline-flex items-center gap-1.5 text-sm px-3.5 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white"
          >
            <PlusIcon className="size-4" /> <span className="hidden sm:inline">New post</span>
          </Link>
        </div>
      </div>

      <div className="flex flex-col xl:flex-row gap-5">
        {/* Grid */}
        <div className="flex-1 min-w-0 bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/60">
            {WEEKDAYS.map((d) => (
              <div key={d} className="px-2 py-2 text-[11px] uppercase tracking-wider text-slate-500 text-center sm:text-left">
                {d}
              </div>
            ))}
          </div>

          <div className={`grid grid-cols-7 ${view === "month" ? "auto-rows-[minmax(64px,1fr)] sm:auto-rows-[minmax(112px,1fr)]" : "auto-rows-[minmax(64px,1fr)] sm:auto-rows-[minmax(420px,1fr)]"}`}>
            {days.map((d) => {
              const k = dayKey(d);
              const list = byDay.get(k) ?? [];
              const outside = view === "month" && d.getMonth() !== cursor.getMonth();
              const isToday = k === todayKey;
              const isPast = k < todayKey;
              const isSelected = k === selectedDay;
              const isDrop = dropTarget === k;
              const max = view === "month" ? 3 : 50;
              return (
                <div
                  key={k}
                  onClick={() => setSelectedDay(k)}
                  onDragOver={(e) => {
                    if (!dragging || isPast) return;
                    e.preventDefault();
                    setDropTarget(k);
                  }}
                  onDragLeave={() => setDropTarget((t) => (t === k ? null : t))}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDropTarget(null);
                    if (dragging) moveTo(dragging, k);
                    setDragging(null);
                  }}
                  className={`relative border-b border-r border-slate-100 p-1 sm:p-1.5 cursor-pointer transition-colors min-w-0 ${
                    outside ? "bg-slate-50/50" : "bg-white"
                  } ${isSelected ? "ring-2 ring-inset ring-red-300" : ""} ${isDrop ? "bg-red-50 ring-2 ring-inset ring-red-400" : ""} ${
                    dragging && isPast ? "opacity-50" : ""
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`text-xs tabular-nums inline-flex items-center justify-center size-6 rounded-full ${
                        isToday ? "bg-red-500 text-white font-semibold" : outside ? "text-slate-400" : "text-slate-700"
                      }`}
                    >
                      {d.getDate()}
                    </span>
                    {/* Mobile: just a count */}
                    {list.length > 0 && (
                      <span className="sm:hidden text-[10px] font-medium text-slate-600 bg-slate-100 rounded-full px-1.5">{list.length}</span>
                    )}
                  </div>
                  <div className="hidden sm:flex flex-col gap-1">
                    {list.slice(0, max).map((p) => (
                      <PostChip key={p._id} post={p} compact={view === "month"} onOpen={setActivePost} onDragStart={setDragging} />
                    ))}
                    {list.length > max && <span className="text-[11px] text-slate-500 px-1">+{list.length - max} more</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected day agenda */}
        <aside className="xl:w-80 shrink-0 bg-white rounded-2xl border border-slate-200 overflow-hidden self-start w-full">
          <div className="flex items-center px-5 py-4 border-b border-slate-100">
            <div>
              <div className="text-sm text-slate-900">
                {new Date(`${selectedDay}T00:00`).toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" })}
              </div>
              <div className="text-xs text-slate-500">{selectedPosts.length} post{selectedPosts.length === 1 ? "" : "s"}</div>
            </div>
            {selectedDay >= todayKey && (
              <Link to={`/schedular?date=${selectedDay}`} className="ml-auto inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-700">
                <PlusIcon className="size-3.5" /> Add
              </Link>
            )}
          </div>
          <div className="p-3 space-y-2 max-h-[60vh] overflow-y-auto">
            {!loaded ? (
              <div className="py-8 flex justify-center text-slate-400">
                <Loader2Icon className="size-5 animate-spin" />
              </div>
            ) : selectedPosts.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-400">Nothing on this day.</p>
            ) : (
              selectedPosts.map((p) => <PostChip key={p._id} post={p} onOpen={setActivePost} onDragStart={setDragging} />)
            )}
          </div>
          <p className="px-5 pb-4 text-[11px] text-slate-400 hidden sm:block">Tip: drag a scheduled post onto another day to move it. The time stays the same.</p>
        </aside>
      </div>

      {activePost && (
        <PostModal
          post={activePost}
          onClose={() => setActivePost(null)}
          onSaved={(p) => setPosts((list) => list.map((x) => (x._id === p._id ? p : x)))}
          onDeleted={(id) => setPosts((list) => list.filter((x) => x._id !== id))}
        />
      )}
    </div>
  );
}

export default CalendarPage;
