/** Public robot marketplace API (Supabase edge function `robot-pages`, anonymous). */
const ENDPOINT =
  import.meta.env.VITE_ROBOT_PAGES_URL ||
  "https://epulmnfbxjmaimefhofp.supabase.co/functions/v1/robot-pages";

export type Template = "minimal" | "bold" | "luxury" | "data" | "story" | "community";

export interface RobotInfo {
  name: string;
  avatar: string | null;
  symbols: unknown;
}

export interface RobotCard {
  slug: string;
  headline: string | null;
  tagline: string | null;
  accent: string | null;
  priceZar: number | null;
  publishedAt: string | null;
  mentor: string;
  robot: RobotInfo | null;
}

export interface RobotPageData extends RobotCard {
  template: Template;
  about: string | null;
  brokerLinks: Array<{ label?: string; url?: string; note?: string }>;
  groupLinks: Array<{ platform?: string; label?: string; url?: string }>;
  testimonials: Array<{ name?: string; handle?: string; quote?: string }>;
  results: Array<{ caption: string; postedOn: string | null; url: string }>;
  /** Several versions at different prices (e.g. iOS / Android). Empty: fall back to priceZar. */
  prices?: Array<{ label: string; zar: number; note?: string }>;
}

export interface PayDetails {
  mentor: string;
  method: string | null;
  detail: string | null;
  priceZar: number | null;
}

async function call<T>(body: Record<string, unknown>): Promise<T> {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (res.status === 404) throw new Error("not-found");
  if (!res.ok) throw new Error("We could not load this right now. Please try again.");
  return res.json() as Promise<T>;
}

export const listRobots = () => call<{ robots: RobotCard[] }>({ action: "list" }).then((r) => r.robots);
export const getRobotPage = (slug: string) =>
  call<{ page: RobotPageData }>({ action: "page", slug }).then((r) => r.page);
export const getPayDetails = (slug: string) => call<PayDetails>({ action: "pay", slug });

/** Symbols come from expert_advisors.symbols, whose shape varies (array or comma string). */
export function symbolList(v: unknown): string[] {
  if (Array.isArray(v)) return v.map(String).filter(Boolean);
  if (typeof v === "string") return v.split(/[,\s]+/).filter(Boolean);
  return [];
}

/** Only allow #rgb/#rrggbb accents from the mentor; anything else falls back to brand cyan. */
export function safeAccent(v: string | null | undefined): string {
  return v && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v) ? v : "#22C9E8";
}

export const zar = (n: number | null) =>
  n == null ? null : "R" + Number(n).toLocaleString("en-ZA", { maximumFractionDigits: 0 });

export interface RobotReview {
  rating: number;
  text: string;
  name: string;
  reply: string | null;
  replyAt: string | null;
  createdAt: string;
}

export const getReviews = (slug: string) =>
  call<{ average: number | null; count: number; reviews: RobotReview[] }>({ action: "reviews", slug });

/** Submit a review. Errors carry the function's own sentence (e.g. the subscriber check). */
export async function submitReview(input: { slug: string; licenseKey: string; rating: number; text: string; name: string }) {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "review", ...input }),
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) throw new Error(data.error || "We could not send your review. Please try again.");
}

export type ReportReason = "fake_results" | "scam" | "impersonation" | "offensive" | "other";

/** Flag a robot page into the admin queue. */
export async function reportPage(input: { slug: string; reason: ReportReason; text: string; contact: string }) {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "report", ...input }),
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) throw new Error(data.error || "We could not send your report. Please try again.");
}
