import { Copy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Panel } from "@/components/primitives";
import { Button } from "@/components/ui/button";

/**
 * Ready-to-post material for bringing mentors to the portal.
 *
 * Every line names NovaHost in the third person, so it can go out from the
 * NovaHost page or from a mentor's own page unchanged. Nothing here may promise
 * profit, or say that NovaHost runs the robot's code: the mentor's MetaTrader
 * makes the decisions, and NovaHost places the trades.
 */

const PORTAL = "https://www.novahost-portal.com";
const APPLY = `${PORTAL}/register`;

const STEPS = [
  ["Put the link in every bio", "TikTok, Instagram, Facebook and WhatsApp. Use the mentor portal link, because it explains the offer before the form."],
  ["Post one short video a day", "Rotate the three scripts below. Film the real app on a real phone."],
  ["Message mentors yourself", "Find people who already sell a robot or teach MT4 and MT5. Write to a few each day by hand. Bulk copies of one message can get an account limited."],
  ["Reply the same day", "Send the application link as soon as they say yes, then approve them under Approve, Mentors."],
  ["Ask new mentors to post", "Once they have a robot page, ask them to share it. Their students pay for the app, and other mentors see it."],
];

const LINKS = [
  { title: "Mentor portal (use this one in a bio)", text: PORTAL },
  { title: "Application form (use this one in a chat)", text: APPLY },
];

const VIDEOS = [
  {
    title: "Video 1: No laptop, no VPS",
    text: `HOOK (first 2 seconds, text on screen)
Your students are still paying for a VPS?

SHOW
A laptop left open at night. Close it. Pick up the phone and open the NovaHost app.

SAY
"If you sell a trading robot, your students need a computer that never goes off, or a VPS every month. With NovaHost they type in your licence key, connect their own MT4 or MT5 account, and trades are placed from NovaHost's servers. No laptop. No VPS."

END
"Got a robot? Apply as a mentor. Link in bio."`,
  },
  {
    title: "Video 2: What a mentor earns",
    text: `HOOK (first 2 seconds, text on screen)
Robot sellers: you are missing this income

SHOW
The commission table on the mentor portal.

SAY
"On NovaHost you sell your robot at your own price, and buyers pay you directly. NovaHost takes nothing from that. Then, when your students pay for the app, you also earn commission. It starts at 15 percent and goes up to 30 percent when 50 students pay in a month."

END
"Every mentor is checked by hand. Apply with your real links. Link in bio."`,
  },
  {
    title: "Video 3: From robot to first key",
    text: `HOOK (first 2 seconds, text on screen)
How to put your robot on a phone

SHOW
Screen recording of the portal: upload the robot, make a licence key, open the robot page. Hide every key and email.

SAY
"Step one, apply and get approved. Step two, add your robot and connect your MetaTrader. Step three, make a licence key for your student. Step four, share your robot page. That is it."

END
"Comment ROBOT and I will send you the link."`,
  },
];

const POSTS = [
  {
    title: "Instagram and Facebook",
    text: `You built the robot. Your students should not need a laptop to use it.

With NovaHost, mentors get:
- Their robot on every student's phone
- Licence keys they control
- Their own robot page to share
- 15% to 30% commission when students pay for the app

Buyers pay you directly for your robot. NovaHost takes nothing from that sale.

Every mentor is approved by hand. Apply here: ${PORTAL}

Trading is risky. No robot can promise profit.`,
  },
  {
    title: "TikTok caption",
    text: `Selling a trading robot? Your students can run it from a phone. No laptop, no VPS. Mentor link in bio. Trading is risky. #forexsouthafrica #mt5 #tradingrobot #expertadvisor`,
  },
  {
    title: "WhatsApp status or group",
    text: `Do you sell a trading robot, or know someone who does?

NovaHost is taking on mentors. Students use your robot from their phone, with no laptop and no VPS, and you earn 15% to 30% commission when they pay for the app.

Apply here: ${PORTAL}`,
  },
];

const MESSAGES = [
  {
    title: "First message",
    text: `Hi [name], I saw your posts about [robot name]. Do your students still need a laptop or a VPS to run it?

NovaHost lets them run it from their phone with a licence key that you control. You keep all the money from your robot sales, and you earn commission when they pay for the app.

Can I send you the link?`,
  },
  {
    title: "When they say yes",
    text: `Great. Apply here: ${APPLY}

Use your real Instagram, TikTok and group links, because every mentor is checked by hand. Once you are approved you can add your robot and make your first licence key.`,
  },
  {
    title: "When they ask what they earn",
    text: `Two things.

1. Your robot: you set the price and the buyer pays you directly. NovaHost takes nothing.

2. The app: you earn commission on each student who pays for it.
- 15% to start
- 20% from 10 paid students in a month
- 25% from 25
- 30% from 50

The higher rate counts for all of that month's sales. You can withdraw from R500, and it is paid to your bank once a week.`,
  },
  {
    title: "When they ask what they need",
    text: `Your own MetaTrader stays on, on your computer or your VPS, with the NovaHost connector on the chart. Your robot makes the decisions there, and NovaHost places the trades for your students. Your students only need a phone, your licence key and their own broker account.`,
  },
  {
    title: "No reply after 3 days",
    text: `Hi [name], just checking you saw my message about running [robot name] from a phone. If it is not for you, no problem. If you want to look first, everything is here: ${PORTAL}`,
  },
];

function Snippets({ items }: { items: Array<{ title: string; text: string }> }) {
  const { toast } = useToast();

  const copy = async (title: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({ title: "Copied", description: title });
    } catch {
      toast({ title: "Could not copy", description: "Select the text and copy it by hand.", variant: "destructive" });
    }
  };

  return (
    <ul className="space-y-3">
      {items.map(({ title, text }) => (
        <li key={title} className="rounded-lg border border-border p-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-[13.5px] font-medium">{title}</h3>
            <Button
              variant="outline"
              size="sm"
              className="shrink-0 gap-1.5"
              aria-label={`Copy: ${title}`}
              onClick={() => void copy(title, text)}
            >
              <Copy className="h-3.5 w-3.5" />
              Copy
            </Button>
          </div>
          <p className="mt-2 max-w-[75ch] whitespace-pre-line break-words text-[13px] leading-relaxed text-muted-foreground">
            {text}
          </p>
        </li>
      ))}
    </ul>
  );
}

// shortcut: commission rates and the R500 minimum are written into the text, update them if affiliate_settings changes.
export default function GetMentors() {
  return (
    <div className="space-y-6">
      <p className="max-w-[70ch] text-[13px] text-muted-foreground">
        Everything you need to bring robot sellers to NovaHost from social media. Copy it, change the
        parts in [brackets], and post it yourself.
      </p>

      <Panel title="What to do">
        <ol className="space-y-4">
          {STEPS.map(([title, body], i) => (
            <li key={title} className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                {i + 1}
              </span>
              <div>
                <p className="text-[13.5px] font-medium">{title}</p>
                <p className="mt-0.5 max-w-[70ch] text-[13px] text-muted-foreground">{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </Panel>

      <Panel title="Links to share">
        <Snippets items={LINKS} />
      </Panel>

      <Panel title="Video scripts" description="About 20 to 30 seconds each.">
        <Snippets items={VIDEOS} />
      </Panel>

      <Panel title="Posts">
        <Snippets items={POSTS} />
      </Panel>

      <Panel title="Messages to mentors">
        <Snippets items={MESSAGES} />
      </Panel>

      <Panel title="Keep it safe">
        <ul className="list-disc space-y-1.5 pl-5 text-[13px] text-muted-foreground">
          <li>Never promise profit, a win rate or a monthly return.</li>
          <li>Do not show a trading result unless it is real and the mentor agrees.</li>
          <li>Hide licence keys, emails and account numbers in every recording.</li>
        </ul>
      </Panel>
    </div>
  );
}
