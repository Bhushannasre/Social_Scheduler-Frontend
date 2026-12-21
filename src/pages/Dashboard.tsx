import { useEffect, useState } from "react";
import {
  ActivityIcon,
  CheckCircleIcon,
  ClockIcon,
  SendIcon,
  Share2Icon,
  XCircleIcon,
} from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/useAuth";
import type { Account, Activity, Post } from "../types";
import { getErrorMessage } from "../utils/errors";

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
};

function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    scheduled: 0,
    published: 0,
    failed: 0,
    connectedAccounts: 0,
  });
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [postsRes, accountsRes, activityRes] = await Promise.all([
          api.get<Post[]>("/api/posts"),
          api.get<Account[]>("/api/accounts"),
          api.get<Activity[]>("/api/activity"),
        ]);

        const posts = postsRes.data;
        setStats({
          scheduled: posts.filter((p) => p.status === "scheduled").length,
          published: posts.filter((p) => p.status === "published").length,
          failed: posts.filter((p) => p.status === "failed").length,
          connectedAccounts: accountsRes.data.filter((a) => a.status === "connected").length,
        });
        setActivities(activityRes.data);
      } catch (error) {
        console.log("Error fetching dashboard data:", getErrorMessage(error));
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const statCards = [
    { label: "Scheduled Posts", value: stats.scheduled, icon: ClockIcon, note: "Queued" },
    { label: "Published Posts", value: stats.published, icon: CheckCircleIcon, note: "All time" },
    { label: "Failed Posts", value: stats.failed, icon: XCircleIcon, note: "Needs attention" },
    { label: "Connected Accounts", value: stats.connectedAccounts, icon: Share2Icon, note: "Active" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl text-slate-900">
          {greeting()}
          {user?.name ? `, ${user.name.split(" ")[0]}` : ""}!
        </h2>
        <p className="text-slate-600 text-sm mt-0.5">
          Here's what's happening with your social media today.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="bg-white hover:bg-red-50 relative border border-slate-200 rounded-2xl p-5 hover:border-red-200 transition-all"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="size-10 rounded-xl bg-red-50 flex items-center justify-center">
                <card.icon className="size-5 text-red-500" />
              </div>
              <div className="text-xs absolute right-4 top-4 text-red-500">{card.note}</div>
            </div>
            <div className="text-3xl font-medium text-slate-800 tabular-nums">
              {loading ? "–" : card.value}
            </div>
            <div className="text-sm text-slate-500 mt-1">{card.label}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="text-slate-900">Recent Activity</h2>
          <span className="text-sm text-slate-400">{activities.length} events</span>
        </div>

        {activities.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-6">
            <div className="size-12 bg-slate-100 rounded-xl flex items-center justify-center mb-3">
              <ActivityIcon className="size-6 text-slate-400" />
            </div>
            <p className="text-slate-500">No Activity to Show</p>
            <p className="text-slate-400 text-sm mt-1">
              Connect accounts and schedule posts to see activity here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {activities.map((activity) => (
              <div
                key={activity._id}
                className="flex items-start gap-4 px-6 py-4 hover:bg-slate-50/50 transition-colors"
              >
                <div className="size-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 bg-zinc-100 text-zinc-600">
                  <SendIcon className="size-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600">
                      {activity.actionType === "POST_PUBLISHED" ? "Published" : "AI reply"}
                    </span>
                    <span className="text-xs text-slate-400 shrink-0">
                      {new Date(activity.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-slate-600 text-sm">{activity.description}</p>
                  {activity.relatedPost?.content && (
                    <p className="text-slate-400 text-xs mt-1 line-clamp-1">
                      {activity.relatedPost.content}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
