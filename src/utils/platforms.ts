import { PLATFORMS } from "../assets/assets";

// Same limits the server enforces (server/services/platformRules.ts)
export const PLATFORM_LIMITS: Record<string, number> = {
  twitter: 280,
  linkedin: 3000,
  facebook: 2000,
  instagram: 2200,
};

export const platformMeta = (id: string) => PLATFORMS.find((p) => p.id === id);
export const platformName = (id: string) => platformMeta(id)?.name ?? id;

/** Text a post will publish on a given platform */
export const textFor = (post: { content: string; platformContent?: Record<string, string> }, platform: string) =>
  post.platformContent?.[platform] || post.content;
