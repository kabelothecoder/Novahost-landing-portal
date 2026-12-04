import { EmailLink } from "@/components/EmailLink";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ChevronRight } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { GuideShot } from "@/components/GuideShots";
import { APP_PRICE_ZAR, IOS_APP_URL, PAYPAL_DAYS, PAYPAL_PRICE_USD } from "@/lib/site";

/**
 * How to use the app, step by step. Written for an iPhone owner who has never
 * run an Expert Advisor. Screen and setting names match the iOS app as of
 * 2026-12-02 (Plan, Payment, Unlock, Pairs, Accounts, Settings, Scanner).
 */

type Section = {
  id: string;
  title: string;
  intro?: string;
  steps?: string[];
  tips?: string[];
  warn?: string;
};

const SECTIONS: Section[] = [
  {
    id: "before",
    title: "Before you start",
    intro: "Have these three things ready. Setup takes about ten minutes.",
    steps: [
      "An iPhone with Safari (iOS 16.4 or newer if you want trade notifications).",
      "A licence key from your robot provider. It looks like XXXX-XXXX-XXXX. Without it the app has no robot to run.",
      "Your MetaTrader 4 or 5 login from your broker: the server name, your account number and your trading (master) password.",
    ],
  },
  {
    id: "install",
    title: "1. Install the app",
    intro: "NovaHost is a web app you add to your Home Screen. There is no App Store download.",
    steps: [
      `Open Safari and go to ${IOS_APP_URL.replace("https://", "")}.`,
      "Tap the Share button (the square with an arrow) at the bottom of Safari.",
      "Scroll down and tap “Add to Home Screen”, then tap Add.",
      "Close Safari and open NovaHost from the new icon on your Home Screen. Always open it from the icon, not from a Safari tab.",
    ],
    warn: "Install from app.novahost-ea.app only. Installing from any other address gives your phone a second identity and can lock your licence.",
  },
  {
    id: "pay",
    title: "2. Choose your plan and pay",
    intro: `App access is R${APP_PRICE_ZAR} for ${PAYPAL_DAYS} days (about US$${PAYPAL_PRICE_USD.toFixed(2)}). There is no subscription and nothing renews by itself.`,
    steps: [
      "On the Plan screen, tap the app access plan.",
      "Enter the email address you want your receipt and access details sent to.",
      "Tap Pay with PayPal. PayPal opens; pay with your PayPal balance or a card.",
      "Come back to the NovaHost app. Your payment is confirmed and you get a claim code by email if you need to finish on another device.",
    ],
    tips: ["Paid but the app didn't move on? Close it fully and reopen it from the icon. If it still waits, contact support with your PayPal receipt."],
  },
  {
    id: "key",
    title: "3. Unlock with your licence key",
    steps: [
      "On the Unlock screen, type your licence key exactly as your robot provider gave it, or paste it.",
      "Tap Unlock. The app checks the key and binds it to this phone.",
      "If you were sent a claim code instead of a key, enter the claim code. It works the same way.",
    ],
    tips: [
      "One key works on one phone. This stops keys being shared.",
      "You can copy your key later from Settings → Licence key.",
    ],
  },
  {
    id: "broker",
    title: "4. Connect your broker account",
    intro: "This is the account the robot will trade. Your money stays at your broker; NovaHost only places trades.",
    steps: [
      "Open Accounts and tap Connect broker.",
      "Choose MT4 or MT5, then search for and pick your broker's server. Use the exact server name shown in your MetaTrader app (for example “Exness-MT5Real8”).",
      "Enter your account number (login) and your trading password. A read-only investor password will not work: the robot can't place trades with it.",
      "Tap Connect. The first connection can take up to a minute. Your balance appears when it's done.",
    ],
    warn: "“Server not supported” means that server isn't in our catalogue yet, not that you made a typo. Contact support with the server name.",
  },
  {
    id: "symbols",
    title: "5. Choose what the robot may trade",
    intro: "Brokers name instruments differently (XAUUSD, XAUUSD.m, Gold…). Tell the app which ones are allowed and how they are spelled at your broker.",
    steps: [
      "Open Pairs.",
      "Switch on each instrument you want the robot to trade.",
      "Check the broker symbol name matches your MetaTrader app exactly, including any suffix.",
      "Save. Anything not switched on is refused, even if the robot asks for it.",
    ],
    tips: ["“Autotrading disabled by server” on a trade almost always means the symbol name is wrong for your broker."],
  },
  {
    id: "risk",
    title: "6. Set your risk",
    steps: [
      "Open Settings and set risk per trade. Lot sizes are calculated from your real balance and this setting.",
      "Set the maximum number of open positions.",
      "Optional: set a daily profit target and a daily loss limit, and choose whether the robot stops for the day when one is hit.",
      "Funded or challenge account? In Accounts, tag it with its phase and enter the firm's daily loss and max drawdown rules.",
    ],
    tips: ["Start small. Run the robot on a demo or a small account first until you trust it."],
  },
  {
    id: "auto",
    title: "7. Switch on auto-execute",
    steps: [
      "Go to Settings and turn on “Auto-execute signals”.",
      "From now on, when your robot sends a trade, it's placed on your broker account from our servers. Your phone can be locked or off.",
      "Turn it off at any time to stop new trades. Open trades stay open until they hit their stop or target, or you close them.",
    ],
  },
  {
    id: "notifications",
    title: "8. Get trade notifications",
    steps: [
      "Settings → Notifications → turn on “Allow notifications”, then tap Allow when iPhone asks.",
      "Set Quiet hours if you don't want alerts at night.",
    ],
    tips: ["Notifications only work in the installed app (opened from the Home Screen icon) on iOS 16.4 or newer, not in a Safari tab."],
  },
  {
    id: "daily",
    title: "9. Everyday use",
    steps: [
      "Home shows your balance, open positions and today's result.",
      "Trades shows your history. Tap a trade for details.",
      "Multiple accounts: add more in Accounts, each with its own lot size. Switch between them from Home.",
      "More than one robot? Settings → Switch robot.",
    ],
  },
  {
    id: "scanner",
    title: "10. The AI chart scanner",
    steps: [
      "Open Scanner and upload a screenshot of any chart, from any platform.",
      "You get an entry, a stop loss and a take profit, checked against your own risk rules.",
      "Review it. Nothing is traded until you tap to confirm.",
    ],
    tips: ["You get 1 free scan every month. Extra scans are R150 for 20."],
  },
  {
    id: "voice",
    title: "11. Talk to your robot",
    steps: [
      "Hold the mic button and speak. It only listens while you hold it.",
      "Ask about your account, open trades or the market. It answers out loud.",
      "If it suggests a trade, a confirm card appears. Nothing happens unless you tap it.",
    ],
  },
  {
    id: "phone",
    title: "12. Changing phones",
    steps: [
      "Your licence is bound to one phone. On the new phone, install the app from the same address (step 1).",
      "Enter your licence key. The app offers to move the licence across.",
      "Confirm the move. Your key, plan and settings carry over.",
    ],
    tips: ["Moves are limited to stop key sharing. If you're stuck, contact support."],
  },
  {
    id: "renew",
    title: "13. Renewing",
    steps: [
      `Your access lasts ${PAYPAL_DAYS} days. The app shows how many days are left.`,
      "When it runs out, the app takes you to the Plan screen. Pay again the same way and you continue where you left off.",
    ],
  },
  {
    id: "trouble",
    title: "Troubleshooting",
    steps: [
      "The app is stuck or blank: close it fully (swipe up) and reopen from the Home Screen icon.",
      "Trades aren't being placed: check Auto-execute is on, the broker account shows a balance, and the symbol is switched on in Pairs with the right spelling.",
      "“Invalid licence” or “device mismatch”: make sure you installed from app.novahost-ea.app and opened from the icon, then contact support.",
      "Broker won't connect: check the server name and that you used the trading password, not the investor password.",
      "No signal on your phone: the app keeps working on its last good licence for several days, and trading continues on our servers.",
    ],
  },
];

/** Sections with no picture take the full card width. */
const NO_SHOT = new Set(["before", "renew", "trouble"]);

export default function Guide() {
  useEffect(() => {
    document.title = "How to use NovaHost · Setup guide";
  }, []);

  return (
    <div className="min-h-screen bg-ground text-ink">
      <Header />

      <section className="px-6 pb-10 pt-20 text-center">
        <p className="text-[15px] font-semibold text-violet">Setup guide</p>
        <h1 className="mx-auto mt-3 max-w-[18ch] font-display text-[clamp(2.4rem,6vw,4.25rem)] font-semibold leading-[1.05] tracking-[-0.03em]">
          How to use the NovaHost app.
        </h1>
        <p className="mx-auto mt-5 max-w-[48ch] text-[18px] leading-relaxed text-ink-3">
          From install to your robot's first trade, step by step. For iPhone.
        </p>
      </section>

      <div className="mx-auto grid max-w-[1080px] gap-12 px-6 pb-28 lg:grid-cols-[220px_1fr]">
        <nav className="hidden lg:block">
          <div className="sticky top-24 space-y-1 text-[13.5px]">
            {SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="block rounded-lg px-3 py-1.5 text-ink-3 hover:bg-surface hover:text-ink">
                {s.title}
              </a>
            ))}
          </div>
        </nav>

        <div className="space-y-6">
          {SECTIONS.map((s) => (
            <section key={s.id} id={s.id} className={`scroll-mt-20 grid items-start gap-10 rounded-3xl border border-hairline p-8 sm:p-10 ${NO_SHOT.has(s.id) ? "" : "md:grid-cols-[1fr_230px]"}`}>
              <div>
              <h2 className="text-[26px] font-semibold tracking-tight">{s.title}</h2>
              {s.intro && <p className="mt-3 text-[16px] leading-relaxed text-ink-3">{s.intro}</p>}
              {s.steps && (
                <ol className="mt-6 space-y-4">
                  {s.steps.map((step, i) => (
                    <li key={i} className="flex gap-4 text-[16px] leading-relaxed">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface text-[13px] font-semibold text-violet">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              )}
              {s.warn && (
                <p className="mt-6 flex gap-3 rounded-2xl bg-amber-50 p-4 text-[14.5px] leading-relaxed text-amber-900">
                  <AlertTriangle size={18} className="mt-0.5 shrink-0" />
                  {s.warn}
                </p>
              )}
              {s.tips && (
                <div className="mt-6 space-y-2 rounded-2xl bg-surface p-5 text-[14.5px] leading-relaxed text-ink-2">
                  {s.tips.map((t) => (
                    <p key={t}>
                      <span className="font-semibold text-ink">Tip: </span>
                      {t}
                    </p>
                  ))}
                </div>
              )}
              </div>
              {!NO_SHOT.has(s.id) && (
                <div className="md:sticky md:top-24">
                  <GuideShot id={s.id} />
                </div>
              )}
            </section>
          ))}

          <section className="rounded-3xl bg-surface p-10 text-center">
            <p className="text-[24px] font-semibold tracking-tight">Still stuck?</p>
            <p className="mt-2 text-[16px] text-ink-3">
              Open Support in the app, or{" "}
              <EmailLink subject="NovaHost support" className="text-violet hover:underline">
                email us
              </EmailLink>
              .
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
              <a href={IOS_APP_URL} className="rounded-full bg-violet px-6 py-3 text-[15px] font-medium text-white hover:opacity-90">
                Get the app
              </a>
              <Link to="/faq" className="inline-flex items-center gap-1 text-[15px] text-violet hover:underline">
                Read the FAQ <ChevronRight size={16} />
              </Link>
            </div>
          </section>

          <p className="px-2 text-[12.5px] leading-relaxed text-ink-5">
            Trading forex and CFDs carries a high risk of loss. A robot can lose money as easily as it
            makes it. NovaHost hosts and runs trading robots; it is not a broker and gives no
            financial advice.
          </p>
        </div>
      </div>

      <Footer />
    </div>
  );
}
