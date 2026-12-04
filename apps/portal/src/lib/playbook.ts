// 50 community templates for mentors. "challenge" items create a challenge row;
// everything else lands in the content calendar as an idea.
// Copy rule: real results only, losses included, never "guaranteed" or "signals".

export type PlaybookItem = { group: string; title: string; kind: "challenge" | "content"; days?: number };

const g = (group: string, kind: PlaybookItem["kind"], titles: Array<string | [string, number]>): PlaybookItem[] =>
  titles.map((t) => (Array.isArray(t) ? { group, kind, title: t[0], days: t[1] } : { group, kind, title: t }));

export const PLAYBOOK: PlaybookItem[] = [
  ...g("Challenges", "challenge", [
    ["30-day consistency: run the robot every trading day, post a screenshot", 30],
    ["First-trade week: install, connect broker, first trade in 7 days", 7],
    ["Demo-to-live: 14 days demo, then live with the same settings", 14],
    ["Risk discipline: never above 1% risk per trade for a month", 30],
    ["R1,000 small account: honest weekly updates, wins and losses", 30],
    ["Streak board: most days in a row with the robot running", 30],
    ["Journal challenge: log every trade with a reason", 30],
    ["No manual meddling: let the robot run untouched for 2 weeks", 14],
    ["Bring-a-friend week: both get a bonus when the friend finishes setup", 7],
    ["Monthly recap: best-documented month wins", 30],
  ]),
  ...g("Giveaways", "content", [
    "Giveaway: free month of the app for one random active student",
    "Giveaway: scanner pack for everyone who finishes the setup checklist",
    "Giveaway: 1-on-1 setup call for 3 random entries",
    "Giveaway: group milestone (100 / 500 / 1,000 members)",
    "Giveaway: best honest testimonial video",
    "Giveaway: free key for the best student setup tutorial",
    "Giveaway: robot launch anniversary",
    "Giveaway: branded merch for challenge finishers",
  ]),
  ...g("Live calls", "content", [
    "Weekly live Q&A (Zoom / WhatsApp video)",
    "Live: watch the robot trade the London open",
    "Onboarding call for every new client in week one",
    "Monthly results review: full account, losses included",
    "AMA: the strategy logic",
    "Hot seat: review one student's setup live",
    "Live broker-connection help session",
    "Quarterly town hall: roadmap and changes",
  ]),
  ...g("Proof", "content", [
    "Update my public robot page and verified results",
    "Weekly results post (losing weeks too)",
    "Share third-party verified account link",
    "Drawdown explainer: what a bad month looks like",
    "Why the robot skipped this trade",
    "Backtest vs live results side by side",
    "Student results wall (opt-in, real screenshots)",
    "Trade of the week: entry, stop and target logic",
    "Monthly 'what went wrong' honesty post",
  ]),
  ...g("Education", "content", [
    "Free market outlook / trade ideas of the day",
    "7-day risk-management mini-course",
    "How the robot works explainer",
    "Lot size and risk calculator walkthrough",
    "Monday news-events calendar",
    "Glossary: pips, lots, spread, drawdown",
    "Set up in 5 minutes screen recording",
    "Common mistakes: over-leverage, switching off mid-trade",
  ]),
  ...g("Community", "content", [
    "Welcome message + setup checklist for new members",
    "Student of the month spotlight",
    "Weekly poll: which pair or session to focus on",
    "Referral reward: free month per paid referral",
    "Milestone badges: 30 / 90 / 180 days active",
    "Win-back message for lapsed licences",
    "Feedback Friday: suggestions + public replies",
  ]),
];
