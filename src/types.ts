export interface Account {
  _id: string;
  platform: string;
  handle: string;
  status: "connected" | "disconnected";
  zernioAccountId?: string;
  avatarUrl?: string;
}

export interface Post {
  _id: string;
  content: string;
  platforms: string[];
  mediaUrl?: string;
  mediaType?: "image" | "video";
  /** Per-platform text for platform-aware posts; falls back to `content` */
  platformContent?: Record<string, string>;
  scheduledFor: string;
  publishedAt?: string;
  error?: string;
  status: "draft" | "scheduled" | "published" | "failed";
  createdAt: string;
  updatedAt: string;
}

export interface Generation {
  _id: string;
  prompt: string;
  content: string;
  mediaUrl?: string;
  mediaType?: "image" | "video";
  tone?: string;
  createdAt: string;
  imageError?: string;
  imageProvider?: string;
  platforms?: string[];
  variants?: Record<string, string>;
}

export interface AnalyticsData {
  range: { days: number; from: string; to: string };
  totals: {
    published: number;
    failed: number;
    upcoming: number;
    successRate: number | null;
    generations: number;
    platformAwareGenerations: number;
  };
  events: { at: string; status: "published" | "failed"; platforms: string[]; tailored: boolean }[];
  byPlatform: Record<string, number>;
  byTone: Record<string, number>;
  engagement: {
    available: boolean;
    reason?: string;
    totals?: { impressions: number; reach: number; likes: number; comments: number; shares: number; clicks: number };
    topPosts?: {
      id: string;
      content: string;
      platform?: string;
      url?: string;
      publishedAt?: string;
      likes: number;
      comments: number;
      shares: number;
      impressions: number;
      engagement: number;
    }[];
  };
}

export interface Activity {
  _id: string;
  actionType: string;
  description: string;
  createdAt: string;
  relatedPost?: { _id: string; content: string } | null;
}
