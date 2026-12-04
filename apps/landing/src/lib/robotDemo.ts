import type { RobotPageData, Template } from "@/lib/robots";

/** Sample robot page for the dev-only /r/demo preview. Not shipped (loaded only when import.meta.env.DEV). */

const chart = (up: number[], label: string) => {
  const pts = up.map((y, i) => `${(i * 300) / (up.length - 1)},${150 - y}`).join(" ");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 160"><rect width="300" height="160" fill="#0f1117"/><polyline points="${pts}" fill="none" stroke="#22c55e" stroke-width="3"/><text x="12" y="22" fill="#9ca3af" font-family="monospace" font-size="12">${label}</text></svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
};

const TEMPLATES: Template[] = ["minimal", "bold", "luxury", "data", "story", "community"];

export function demoPage(t: string | null): RobotPageData {
  const template = (TEMPLATES as string[]).includes(t ?? "") ? (t as Template) : "bold";
  return {
    slug: "demo",
    template,
    headline: "Gold Sniper EA",
    tagline: "London and New York session scalper for XAUUSD. Runs on your phone, no VPS.",
    accent: template === "luxury" ? null : "#8B5CF6",
    priceZar: 1500,
    publishedAt: "2026-12-01",
    mentor: "Thabo Trades",
    robot: { name: "Gold Sniper", avatar: null, symbols: ["XAUUSD", "US30", "NAS100"] },
    about:
      "Gold Sniper waits for the London open liquidity sweep, then enters with the trend on a 5-minute break of structure.\n\nEvery trade has a hard stop and a 1:2 target. Max 3 trades a day.",
    prices: [
      { label: "iOS version", zar: 1500, note: "For iPhone. Installs as the NovaHost app from Safari." },
      { label: "Android version", zar: 1200, note: "For Android phones. Same robot, same signals." },
    ],
    results: [
      { caption: "November: +18.4%", postedOn: "2026-11-30", url: chart([20, 30, 28, 45, 60, 58, 80, 95, 110], "NOV +18.4%") },
      { caption: "October: +11.2%", postedOn: "2026-10-31", url: chart([20, 25, 40, 35, 50, 62, 60, 75, 82], "OCT +11.2%") },
      { caption: "September: +7.9%", postedOn: "2026-09-30", url: chart([20, 18, 30, 42, 38, 50, 55, 52, 66], "SEP +7.9%") },
    ],
    testimonials: [
      { name: "Lerato M.", handle: "@lerato_fx", quote: "First month passed my challenge. Never touched a VPS." },
      { name: "Sipho K.", handle: "@siphotrades", quote: "Set it once on my phone and it just runs during London." },
    ],
    groupLinks: [
      { platform: "telegram", label: "Telegram signals group", url: "https://t.me/" },
      { platform: "whatsapp", label: "WhatsApp community", url: "https://wa.me/" },
    ],
    brokerLinks: [{ label: "Exness", url: "https://exness.com", note: "Low gold spreads" }],
  };
}
