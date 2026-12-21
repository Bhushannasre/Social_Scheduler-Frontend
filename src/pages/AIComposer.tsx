import {
  CalendarIcon,
  ClockIcon,
  HistoryIcon,
  Loader2Icon,
  SparklesIcon,
  TimerIcon,
  XIcon,
  LayersIcon,
  AlertTriangleIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/axios";
import { PLATFORMS } from "../assets/assets";
import { useConnectedPlatforms } from "../hooks/useConnectedPlatforms";
import type { Generation } from "../types";
import { getErrorMessage } from "../utils/errors";
import { PLATFORM_LIMITS, platformMeta, platformName } from "../utils/platforms";

const tones = [
  "Professional",
  "Casual",
  "Friendly",
  "Humorous",
  "Inspirational",
  "Persuasive",
  "Informative",
  "Empathetic",
  "Authoritative",
  "Optimistic",
];

function AIComposer() {
  const [prompt, setPrompt] = useState("");
  const [tone, setTone] = useState("Professional");
  const [generateImage, setGenerateImage] = useState(true);
  const [loading, setLoading] = useState(false);
  const [generations, setGenerations] = useState<Generation[]>([]);
  // Platform-aware mode: platforms to write a tailored version for (empty = one general post)
  const [tailorFor, setTailorFor] = useState<string[]>([]);
  const { connected } = useConnectedPlatforms();

  // Scheduling state
  const [activeScheduler, setActiveScheduler] = useState<Generation | null>(null);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [scheduling, setScheduling] = useState(false);
  // Editable per-platform text inside the schedule modal
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [editTab, setEditTab] = useState<string>("");

  const today = new Date().toLocaleDateString("en-CA");

  useEffect(() => {
    const fetchGenerations = async () => {
      try {
        const { data } = await api.get<Generation[]>("/api/posts/generations");
        setGenerations(data);
      } catch (error) {
        console.log("Could not load generations:", getErrorMessage(error));
      }
    };
    fetchGenerations();
  }, []);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const { data } = await api.post<Generation>("/api/posts/generate", {
        prompt,
        tone,
        generateImage,
        platforms: tailorFor.length ? tailorFor : undefined,
      });
      setGenerations((prev) => [data, ...prev]);
      setPrompt("");
      if (generateImage && !data.mediaUrl) {
        toast.error(`Post generated, but no image could be created. ${data.imageError || ""}`.trim(), {
          duration: 8000,
        });
      } else if (data.imageProvider && data.imageProvider !== "Leonardo") {
        toast.success(`Post generated (image via ${data.imageProvider})`);
      } else {
        toast.success("Post generated");
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not generate post"));
    } finally {
      setLoading(false);
    }
  };

  const removeGeneration = async (id: string) => {
    try {
      await api.delete(`/api/posts/generations/${id}`);
      setGenerations((prev) => prev.filter((g) => g._id !== id));
      toast.success("Post removed");
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not remove post"));
    }
  };

  const confirmRemove = (id: string) => {
    toast(
      (t) => (
        <div className="flex flex-col gap-3">
          <span className="text-sm text-slate-700">Do you want to remove the post?</span>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="px-3 py-1 rounded-md text-xs bg-slate-100 text-slate-700 hover:bg-slate-200"
              onClick={() => toast.dismiss(t.id)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="px-3 py-1 rounded-md text-xs bg-red-500 text-white hover:bg-red-600"
              onClick={() => {
                toast.dismiss(t.id);
                removeGeneration(id);
              }}
            >
              Remove
            </button>
          </div>
        </div>
      ),
      { duration: Infinity }
    );
  };

  const togglePlatform = (id: string) =>
    setSelectedPlatforms((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const openScheduler = (gen: Generation) => {
    setActiveScheduler(gen);
    const variants = gen.variants ?? {};
    setEdits({ ...variants });
    const variantPlatforms = Object.keys(variants);
    setEditTab(variantPlatforms[0] ?? "");
    // Preselect the platforms this post was written for, if they are connected
    setSelectedPlatforms(variantPlatforms.filter((p) => connected.includes(p)));
  };

  const closeScheduler = () => {
    setActiveScheduler(null);
    setEdits({});
    setEditTab("");
    setSelectedPlatforms([]);
    setScheduledDate("");
    setScheduledTime("");
  };

  const handleSchedule = async () => {
    if (!activeScheduler) return;

    const scheduledAt = new Date(`${scheduledDate}T${scheduledTime}`);
    if (scheduledAt.getTime() <= Date.now()) {
      toast.error("Please pick a date and time in the future.");
      return;
    }

    setScheduling(true);
    try {
      // Tailored text for the selected platforms that have a version
      const platformContent = Object.fromEntries(
        selectedPlatforms.filter((p) => edits[p]?.trim()).map((p) => [p, edits[p].trim()])
      );
      await api.post("/api/posts", {
        content: activeScheduler.content,
        platformContent: Object.keys(platformContent).length ? platformContent : undefined,
        platforms: selectedPlatforms,
        scheduledFor: scheduledAt.toISOString(),
        mediaUrl: activeScheduler.mediaUrl || undefined,
        mediaType: activeScheduler.mediaUrl ? activeScheduler.mediaType || "image" : undefined,
      });
      toast.success("Post scheduled");
      closeScheduler();
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not schedule post"));
    } finally {
      setScheduling(false);
    }
  };

  // Text each selected platform will publish, and any over that platform's limit
  const textForPlatform = (p: string) => (edits[p] ?? "").trim() || activeScheduler?.content || "";
  const overLimit = selectedPlatforms.filter((p) => textForPlatform(p).length > (PLATFORM_LIMITS[p] ?? Infinity));
  const hasVariants = !!activeScheduler?.variants && Object.keys(activeScheduler.variants).length > 0;

  const canSchedule =
    selectedPlatforms.length > 0 && scheduledDate !== "" && scheduledTime !== "" && overLimit.length === 0;

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-12 animate-in fade-in duration-700">
      {/* Input Section */}
      <div className="space-y-6 text-center mt-20">
        <h1 className="text-3xl text-slate-700 tracking-tight">
          What should we create today?
        </h1>

        <div className="relative group mt-12">
          <textarea
            className="w-full px-6 py-4 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none h-32"
            placeholder="Share your idea... (e.g. A post about the launch of new eco-friendly coffee beans)"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />

          <div className="absolute bottom-4 right-2.5 flex items-center gap-3 text-sm">
            <button
              type="button"
              className="flex items-center gap-2 rounded-full bg-red-100 px-3 py-1.5 text-slate-700 hover:bg-red-200 focus:outline-none"
              onClick={() => setGenerateImage((v) => !v)}
            >
              <span>AI Image</span>
              <span
                className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                  generateImage ? "bg-red-500" : "bg-slate-300"
                }`}
              >
                <span
                  className={`pointer-events-none size-4 rounded-full bg-white shadow transition-transform duration-200 ${
                    generateImage ? "translate-x-4" : "translate-x-0"
                  }`}
                />
              </span>
            </button>

            <button
              type="button"
              disabled={loading || prompt.trim() === ""}
              className="bg-slate-900 hover:bg-slate-800 text-white flex items-center gap-2 px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleGenerate}
            >
              {loading ? (
                <>
                  <Loader2Icon className="size-4 animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  Generate
                  <SparklesIcon className="size-4" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Tone */}
        <div className="flex flex-wrap justify-center gap-2">
          {tones.map((t) => (
            <button
              key={t}
              type="button"
              className={`px-4 py-2 rounded-full text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                tone === t
                  ? "bg-red-500 text-white"
                  : "bg-slate-200 text-slate-700 hover:bg-slate-300"
              }`}
              onClick={() => setTone(t)}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Platform-aware */}
        <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-4 text-left">
          <div className="flex items-center gap-2 text-sm text-slate-700">
            <LayersIcon className="size-4 text-red-500" />
            <span className="font-medium">Write a version for each platform</span>
            <span className="text-slate-400 text-xs">(optional)</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            X gets a short punchy post under 280 characters, LinkedIn a professional one, Instagram a caption with hashtags, Facebook a conversational one.
          </p>
          <div className="flex flex-wrap gap-2 mt-3">
            {PLATFORMS.map((p) => {
              const on = tailorFor.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setTailorFor((prev) => (on ? prev.filter((x) => x !== p.id) : [...prev, p.id]))}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm transition-colors ${
                    on ? "bg-slate-900 border-slate-900 text-white" : "border-slate-200 text-slate-600 hover:border-slate-300"
                  }`}
                >
                  <p.icon className="size-3.5" /> {p.name}
                </button>
              );
            })}
            {tailorFor.length > 0 && (
              <button type="button" onClick={() => setTailorFor([])} className="text-xs text-slate-500 hover:text-slate-700 px-2">
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* AI Generated Posts */}
      <div className="space-y-6 pt-12 border-t border-slate-100">
        <div className="flex items-center justify-between text-slate-600">
          <div className="flex items-center gap-2">
            <HistoryIcon className="size-5" />
            <h2 className="text-xl">Recent Generations</h2>
          </div>
          <span className="text-sm text-slate-500 bg-slate-50 px-2">
            {generations.length} total
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {generations.map((gen) => (
            <div
              key={gen._id}
              className="group bg-white rounded-2xl border border-slate-100 p-5 hover:border-red-200 transition-all relative overflow-hidden"
            >
              <button
                type="button"
                aria-label="Remove post"
                title="Remove post"
                onClick={() => confirmRemove(gen._id)}
                className="absolute top-3 right-3 z-10 p-1 rounded-full text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors"
              >
                <XIcon className="size-4" />
              </button>
              <div className="flex flex-col h-full space-y-4">
                <div className="flex items-center justify-between pr-7">
                  <span className="text-xs text-slate-400 uppercase tracking-widest">
                    {new Date(gen.createdAt).toLocaleString()}
                  </span>
                  <span className="text-xs text-red-500 bg-red-50 px-2 py-0.5 rounded-md">
                    {gen.tone}
                  </span>
                </div>

                {gen.variants && Object.keys(gen.variants).length > 0 && (
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <LayersIcon className="size-3.5" />
                    {Object.keys(gen.variants).length} versions
                    <span className="flex items-center gap-1 text-slate-400">
                      {Object.keys(gen.variants).map((pl) => {
                        const meta = platformMeta(pl);
                        return meta ? <meta.icon key={pl} className="size-3" aria-label={meta.name} /> : null;
                      })}
                    </span>
                  </div>
                )}

                <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed flex-1">
                  {gen.content}
                </p>

                {gen.mediaUrl && (
                  <div className="rounded-xl overflow-hidden border border-slate-50 bg-slate-50">
                    <img
                      src={gen.mediaUrl}
                      alt="Generated media"
                      className="w-full h-auto aspect-video object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                    />
                  </div>
                )}

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => openScheduler(gen)}
                    className="flex-1 bg-slate-100 hover:bg-red-500 hover:text-white text-slate-600 text-xs py-2.5 rounded-lg transition-all"
                  >
                    Schedule Post
                  </button>
                </div>
              </div>
            </div>
          ))}

          {generations.length === 0 && (
            <div className="col-span-full py-20 text-center space-y-2">
              <div className="size-12 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto text-slate-300">
                <SparklesIcon className="size-6" />
              </div>
              <p className="text-slate-500">
                No content generated yet. Try generating some content using the AI.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Scheduler Modal */}
      {activeScheduler && (
        <div className="fixed inset-0 min-h-screen z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="flex items-center justify-between px-8 py-4 border-b border-slate-100 bg-slate-50/30">
              <h3 className="text-slate-900">Schedule Generation</h3>
              <button
                type="button"
                aria-label="Close"
                onClick={closeScheduler}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-400 transition-colors"
              >
                <XIcon className="size-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-8 space-y-6 overflow-y-auto">
              {/* Preview */}
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 space-y-4">
                {hasVariants ? (
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {Object.keys(activeScheduler.variants!).map((pl) => {
                        const meta = platformMeta(pl);
                        const len = (edits[pl] ?? "").length;
                        const over = len > (PLATFORM_LIMITS[pl] ?? Infinity);
                        return (
                          <button
                            key={pl}
                            type="button"
                            onClick={() => setEditTab(pl)}
                            className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border ${
                              editTab === pl ? "bg-slate-900 text-white border-slate-900" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100"
                            }`}
                          >
                            {meta && <meta.icon className="size-3" />} {platformName(pl)}
                            {over && <AlertTriangleIcon className="size-3 text-amber-500" aria-label="Over the limit" />}
                          </button>
                        );
                      })}
                    </div>
                    {editTab && (
                      <>
                        <textarea
                          aria-label={`${platformName(editTab)} text`}
                          className="w-full min-h-40 px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 leading-relaxed outline-none focus:border-red-300 resize-y"
                          value={edits[editTab] ?? ""}
                          onChange={(e) => setEdits((prev) => ({ ...prev, [editTab]: e.target.value }))}
                        />
                        <div
                          className={`text-right text-xs tabular-nums ${
                            (edits[editTab] ?? "").length > (PLATFORM_LIMITS[editTab] ?? Infinity) ? "text-red-600 font-medium" : "text-slate-400"
                          }`}
                        >
                          {(edits[editTab] ?? "").length} / {PLATFORM_LIMITS[editTab]} characters
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <p className="text-slate-800 text-sm leading-relaxed whitespace-pre-wrap">
                    {activeScheduler.content}
                  </p>
                )}
                {activeScheduler.mediaUrl && (
                  <img
                    src={activeScheduler.mediaUrl}
                    alt="preview"
                    className="w-full aspect-video object-cover rounded-xl border border-slate-200 shadow-sm"
                  />
                )}
              </div>

              {/* Channels */}
              <div>
                <label className="block text-xs text-slate-600 uppercase tracking-widest mb-3">
                  Select Channels
                </label>
                <div className="flex flex-wrap gap-2">
                  {PLATFORMS.map((p) => {
                    const active = selectedPlatforms.includes(p.id);
                    const isConnected = connected.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        disabled={!isConnected}
                        title={isConnected ? p.name : `Connect ${p.name} first (Social Accounts)`}
                        onClick={() => togglePlatform(p.id)}
                        className={`p-2.5 rounded-md border text-xs transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                          active
                            ? "bg-red-500/80 border-red-500 text-white"
                            : "bg-white border-slate-200 text-slate-400 hover:border-slate-300"
                        }`}
                      >
                        <p.icon className="size-5" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {overLimit.length > 0 && (
                <div className="flex items-start gap-2 text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3">
                  <AlertTriangleIcon className="size-4 mt-0.5 shrink-0" />
                  <span>
                    Too long for {overLimit.map((p) => `${platformName(p)} (max ${PLATFORM_LIMITS[p]})`).join(", ")}.{" "}
                    {hasVariants ? "Shorten that version above." : "Untick it, or generate platform versions instead."}
                  </span>
                </div>
              )}

              {/* Date and Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="relative">
                  <CalendarIcon className="size-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="date"
                    min={today}
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-md text-slate-900 text-sm focus:outline-none transition-all"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                  />
                </div>
                <div className="relative">
                  <ClockIcon className="size-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="time"
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-md text-slate-900 text-sm focus:outline-none transition-all"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-8 py-5 border-t border-slate-100 bg-slate-50/50">
              <button
                type="button"
                onClick={handleSchedule}
                disabled={scheduling || !canSchedule}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-md bg-slate-200 text-slate-700 hover:bg-red-500 hover:text-white transition disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-slate-200 disabled:hover:text-slate-700"
              >
                {scheduling ? (
                  <Loader2Icon className="size-4 animate-spin" />
                ) : (
                  <TimerIcon className="size-4" />
                )}
                Schedule Post
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AIComposer;