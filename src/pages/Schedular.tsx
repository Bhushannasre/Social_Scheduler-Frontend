import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/axios";
import { PLATFORMS } from "../assets/assets";
import { useConnectedPlatforms } from "../hooks/useConnectedPlatforms";
import type { Post } from "../types";
import {
  CalendarIcon,
  CalendarDaysIcon,
  ClockIcon,
  SendIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";
import { getErrorMessage } from "../utils/errors";

function Scheduler() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [content, setContent] = useState("");
  const [searchParams] = useSearchParams();
  // Prefilled when coming from the calendar ("/schedular?date=YYYY-MM-DD")
  const [scheduledDate, setScheduledDate] = useState(() => {
    const d = searchParams.get("date") || "";
    return /^\d{4}-\d{2}-\d{2}$/.test(d) && d >= new Date().toLocaleDateString("en-CA") ? d : "";
  });
  const [scheduledTime, setScheduledTime] = useState("");
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const { connected } = useConnectedPlatforms();

  // Load posts, then refresh every 30s so "scheduled" posts move to "published"
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const { data } = await api.get<Post[]>("/api/posts");
        setPosts(data);
      } catch (error) {
        console.log("Could not load posts:", getErrorMessage(error));
      }
    };
    fetchPosts();
    const interval = setInterval(fetchPosts, 30000);
    return () => clearInterval(interval);
  }, []);

  // Preview URL for the chosen file, released when the file changes or the page unmounts
  const previewUrl = useMemo(() => (mediaFile ? URL.createObjectURL(mediaFile) : null), [mediaFile]);
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const scheduled = posts.filter((p) => p.status === "scheduled");
  const published = posts.filter((p) => p.status === "published");
  const failed = posts.filter((p) => p.status === "failed");

  // en-CA gives YYYY-MM-DD in local time (toISOString would use UTC)
  const today = new Date().toLocaleDateString("en-CA");

  const togglePlatform = (id: string) =>
    setSelectedPlatforms((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();

    const scheduledAt = new Date(`${scheduledDate}T${scheduledTime}`);
    if (scheduledAt.getTime() <= Date.now()) {
      toast.error("Please pick a date and time in the future.");
      return;
    }

    setLoading(true);
    try {
      const form = new FormData();
      form.append("content", content);
      form.append("platforms", JSON.stringify(selectedPlatforms));
      form.append("scheduledFor", scheduledAt.toISOString());
      if (mediaFile) form.append("media", mediaFile);

      const { data } = await api.post<Post>("/api/posts", form);
      setPosts((prev) => [...prev, data]);
      setContent("");
      setScheduledDate("");
      setScheduledTime("");
      setSelectedPlatforms([]);
      setMediaFile(null);
      toast.success("Post scheduled");
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not schedule post"));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (postId: string) => {
    if (!window.confirm("Delete this post?")) return;
    try {
      await api.delete(`/api/posts/${postId}`);
      setPosts((prev) => prev.filter((p) => p._id !== postId));
      toast.success("Post deleted");
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not delete post"));
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full">
      {/* Compose Panel */}
      <div className="w-full lg:w-[460px] shrink-0">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col gap-4">
          <div className="flex items-center gap-2 mb-6">
            <h2 className="text-lg text-slate-700">Compose Post</h2>
          </div>

          <form className="space-y-5" onSubmit={handleSchedule}>
            {/* Platforms */}
            <div>
              <label className="block text-sm font-medium text-slate-700 uppercase mb-2">
                Platforms
              </label>
              <div className="flex flex-wrap gap-3">
                {PLATFORMS.map((p) => {
                  const active = selectedPlatforms.includes(p.id);
                  const isConnected = connected.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={!isConnected}
                      title={isConnected ? p.name : `Connect ${p.name} first (Social Accounts)`}
                      className={`flex items-center gap-1.5 p-3 rounded-md border transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed ${
                        active
                          ? "bg-red-50 border-red-300 text-red-500 scale-105"
                          : "border-slate-200 text-slate-500 hover:border-slate-300"
                      }`}
                      onClick={() => togglePlatform(p.id)}
                    >
                      <p.icon className="size-5" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Content */}
            <div>
              <label className="block text-xs text-slate-500 uppercase mb-2">
                Content
              </label>
              <textarea
                required
                rows={5}
                maxLength={280}
                placeholder="What do you want to share today?"
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 text-sm placeholder-slate-400 outline-none resize-none"
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
              <div
                className={`text-right text-xs mt-1 font-medium ${
                  content.length > 270 ? "text-red-500" : "text-slate-400"
                }`}
              >
                {content.length}/280
              </div>
            </div>

            {/* Media Upload */}
            <div>
              <span className="block text-sm text-slate-500 uppercase mb-2">
                Media (optional)
              </span>

              {mediaFile && previewUrl ? (
                <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                  {mediaFile.type.startsWith("image/") ? (
                    <img
                      src={previewUrl}
                      alt="preview"
                      className="w-full h-auto object-cover"
                    />
                  ) : (
                    <video
                      src={previewUrl}
                      controls
                      className="w-full h-auto object-cover"
                    />
                  )}
                  <button
                    type="button"
                    aria-label="Remove media"
                    className="absolute top-2 right-2 size-7 p-1 bg-slate-900/60 text-white rounded-full hover:bg-slate-900/80 flex items-center justify-center transition-colors"
                    onClick={() => setMediaFile(null)}
                  >
                    <XIcon className="size-4" />
                  </button>
                </div>
              ) : (
                <label className="flex items-center justify-center gap-2 p-5 py-10 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 cursor-pointer hover:border-red-300 transition-all group">
                  <span className="text-sm text-slate-500 group-hover:text-red-600">
                    Click to upload image or video
                  </span>
                  <input
                    type="file"
                    accept="image/*,video/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setMediaFile(file);
                      e.target.value = "";
                    }}
                  />
                </label>
              )}
            </div>

            {/* Date and Time */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-slate-500 uppercase mb-2">
                  Date
                </label>
                <div className="relative">
                  <CalendarIcon className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="date"
                    required
                    min={today}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 outline-none"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-500 uppercase mb-2">
                  Time
                </label>
                <div className="relative">
                  <ClockIcon className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="time"
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 outline-none"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || selectedPlatforms.length === 0}
              className="w-full py-3 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-full transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Scheduling..." : "Schedule Post"}
            </button>
          </form>
        </div>
      </div>

      {/* Queue Panel */}
      <div className="flex-1 flex flex-col gap-6 min-w-0">
        {/* Upcoming Posts */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="flex items-center gap-2.5 px-5 py-4 border-b border-slate-100">
            <CalendarDaysIcon className="size-4 text-zinc-500" />
            <h3 className="text-slate-900 text-sm">Upcoming</h3>
            <span className="ml-auto text-xs font-bold bg-zinc-100 text-zinc-700 px-2 py-0.5 rounded-full">
              {scheduled.length}
            </span>
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-slate-50">
            {scheduled.length === 0 ? (
              <div className="py-10 text-center text-slate-400 text-sm">
                No posts scheduled yet.
              </div>
            ) : (
              scheduled.map((post) => (
                <div
                  key={post._id}
                  className="px-5 py-4 hover:bg-slate-50/60 transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex gap-1.5 items-center">
                      {post.platforms.map((pl: string) => {
                        const meta = PLATFORMS.find((p) => p.id === pl);
                        return meta ? (
                          <meta.icon
                            key={pl}
                            className="size-3.5 text-slate-400"
                          />
                        ) : null;
                      })}
                    </div>
                    <div className="flex items-center gap-2">
                      {post.mediaType && (
                        <span className="text-xs bg-slate-100 text-slate-600 border border-slate-200 px-1.5 py-0.5 rounded-md font-semibold capitalize">
                          {post.mediaType}
                        </span>
                      )}
                      <span className="text-sm text-slate-400">
                        {new Date(post.scheduledFor).toLocaleString()}
                      </span>
                      <button
                        type="button"
                        aria-label="Delete post"
                        className="text-slate-300 hover:text-red-500 transition-colors"
                        onClick={() => handleDelete(post._id)}
                      >
                        <Trash2Icon className="size-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-slate-500 text-sm line-clamp-2 max-w-md">
                    {post.content}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Published Posts */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="flex items-center gap-2.5 px-5 py-4 border-b border-slate-100">
            <SendIcon className="size-4 text-zinc-500" />
            <h3 className="text-slate-900 text-sm">Published</h3>
            <span className="ml-auto text-xs font-bold bg-zinc-100 text-zinc-700 px-2 py-0.5 rounded-full">
              {published.length}
            </span>
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-slate-50">
            {published.length === 0 ? (
              <div className="py-10 text-center text-slate-400 text-sm">
                No posts published yet.
              </div>
            ) : (
              published.map((post) => (
                <div
                  key={post._id}
                  className="px-5 py-4 hover:bg-slate-50/60 transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex gap-1.5 items-center">
                      {post.platforms.map((pl: string) => {
                        const meta = PLATFORMS.find((p) => p.id === pl);
                        return meta ? (
                          <meta.icon
                            key={pl}
                            className="size-3.5 text-slate-400"
                          />
                        ) : null;
                      })}
                    </div>
                    <div className="flex items-center gap-2">
                      {post.mediaType && (
                        <span className="text-xs bg-slate-100 text-slate-600 border border-slate-200 px-1.5 py-0.5 rounded-md font-semibold capitalize">
                          {post.mediaType}
                        </span>
                      )}
                      <span className="text-sm text-slate-400">
                        {new Date(post.updatedAt).toLocaleString()}
                      </span>
                      <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-0.5 rounded-full">
                        Published
                      </span>
                    </div>
                  </div>
                  <p className="text-slate-500 text-sm line-clamp-2 max-w-[80%]">
                    {post.content}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Failed Posts (only shown when there are some) */}
        {failed.length > 0 && (
          <div className="bg-white rounded-2xl border border-red-100 overflow-hidden">
            <div className="flex items-center gap-2.5 px-5 py-4 border-b border-red-100">
              <XIcon className="size-4 text-red-500" />
              <h3 className="text-slate-900 text-sm">Failed</h3>
              <span className="ml-auto text-xs font-bold bg-red-50 text-red-600 px-2 py-0.5 rounded-full">
                {failed.length}
              </span>
            </div>
            <div className="max-h-72 overflow-y-auto divide-y divide-slate-50">
              {failed.map((post) => (
                <div key={post._id} className="px-5 py-4 flex items-start gap-3">
                  <p className="flex-1 text-slate-500 text-sm line-clamp-2">{post.content}</p>
                  <span className="text-xs text-slate-400 shrink-0">
                    {new Date(post.scheduledFor).toLocaleString()}
                  </span>
                  <button
                    type="button"
                    aria-label="Delete post"
                    className="text-slate-300 hover:text-red-500 transition-colors"
                    onClick={() => handleDelete(post._id)}
                  >
                    <Trash2Icon className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Scheduler;