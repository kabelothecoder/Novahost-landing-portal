import { Bell, Check, ChevronRight, Lock, Plus, Search, Share, SquarePlus } from "lucide-react";

/**
 * Pictures for the setup guide.
 *
 * Steps that have a real app screenshot use it (public/app/*.png). The rest are
 * drawn here as simplified iPhone screens in the app's own look (soft lavender
 * ground, gradient pill buttons). They illustrate where to tap; they are not
 * pixel copies of the app, and every label matches the guide text.
 */

const PILL = "linear-gradient(100deg, #A78BDB 0%, #6C9BE6 100%)";

function Frame({ children, caption }: { children: React.ReactNode; caption: string }) {
  return (
    <figure className="mx-auto w-full max-w-[230px]">
      <div className="rounded-[2.6rem] bg-[#1D1D1F] p-[8px] shadow-[0_40px_80px_-30px_rgba(29,29,31,0.45)]">
        <div className="relative flex aspect-[9/19.5] flex-col overflow-hidden rounded-[2.1rem] bg-[#F2F4FA] text-[11px] text-[#1D1D1F]">
          <div className="mx-auto mt-2 h-[18px] w-[72px] rounded-full bg-[#1D1D1F]" />
          {children}
        </div>
      </div>
      <figcaption className="mt-3 text-center text-[12.5px] text-ink-3">{caption}</figcaption>
    </figure>
  );
}

function Shot({ src, caption }: { src: string; caption: string }) {
  return (
    <figure className="mx-auto w-full max-w-[230px]">
      <div className="rounded-[2.6rem] bg-[#1D1D1F] p-[8px] shadow-[0_40px_80px_-30px_rgba(29,29,31,0.45)]">
        <img src={src} alt={caption} loading="lazy" className="w-full rounded-[2.1rem]" />
      </div>
      <figcaption className="mt-3 text-center text-[12.5px] text-ink-3">{caption}</figcaption>
    </figure>
  );
}

const Btn = ({ children }: { children: React.ReactNode }) => (
  <div className="rounded-full py-2.5 text-center text-[11.5px] font-semibold text-white ring-2 ring-violet/40 ring-offset-2" style={{ background: PILL }}>
    {children}
  </div>
);

const Field = ({ label, value, focus }: { label: string; value: string; focus?: boolean }) => (
  <div>
    <p className="mb-1 text-[9px] font-semibold uppercase tracking-wider text-[#8A94A6]">{label}</p>
    <div className={`rounded-xl bg-white px-3 py-2 font-mono text-[10.5px] ${focus ? "ring-2 ring-violet" : "ring-1 ring-[#E3E6EE]"}`}>{value}</div>
  </div>
);

const Title = ({ children }: { children: React.ReactNode }) => <p className="px-4 pt-4 text-[17px] font-bold tracking-tight">{children}</p>;

function Install() {
  return (
    <Frame caption="Share → Add to Home Screen">
      <div className="mx-3 mt-3 rounded-lg bg-white px-3 py-1.5 text-center text-[10px] text-[#6E6E73]">app.novahost-ea.app</div>
      <div className="flex-1" />
      <div className="mx-2 mb-2 rounded-2xl bg-white p-2 shadow-lg">
        {["Copy", "Add to Reading List", "Add to Home Screen", "Find on Page"].map((x) => (
          <div key={x} className={`flex items-center justify-between rounded-lg px-3 py-2 ${x === "Add to Home Screen" ? "bg-violet/10 font-semibold text-violet" : ""}`}>
            {x}
            {x === "Add to Home Screen" && <SquarePlus size={13} />}
          </div>
        ))}
      </div>
      <div className="flex justify-center border-t border-[#E3E6EE] bg-white py-2">
        <Share size={16} className="text-[#0A84FF]" />
      </div>
    </Frame>
  );
}

function Pay() {
  return (
    <Frame caption="Plan → Pay with PayPal">
      <Title>Choose your plan</Title>
      <div className="mx-3 mt-3 rounded-2xl bg-white p-4 ring-2 ring-violet">
        <p className="text-[10px] font-semibold text-[#8A94A6]">APP ACCESS</p>
        <p className="mt-1 text-[22px] font-bold">R349</p>
        <p className="text-[10px] text-[#6E6E73]">30 days · no auto-billing</p>
        {["Robot hosted 24/7", "Any MT4/MT5 broker", "1 free scan / month"].map((x) => (
          <p key={x} className="mt-1.5 flex items-center gap-1.5 text-[10px]"><Check size={11} className="text-violet" />{x}</p>
        ))}
      </div>
      <div className="mx-3 mt-3"><Field label="Email" value="you@email.com" /></div>
      <div className="flex-1" />
      <div className="mx-3 mb-5"><Btn>Pay with PayPal</Btn></div>
    </Frame>
  );
}

function Key() {
  return (
    <Frame caption="Unlock → type your key">
      <div className="mx-auto mt-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow"><Lock size={22} className="text-violet" /></div>
      <p className="mt-4 text-center text-[16px] font-bold">Unlock your robot</p>
      <p className="mx-6 mt-1 text-center text-[10px] text-[#6E6E73]">Enter the licence key from your robot provider.</p>
      <div className="mx-4 mt-5"><Field label="Licence key" value="ABCD-1234-EFGH" focus /></div>
      <div className="flex-1" />
      <div className="mx-4 mb-5"><Btn>Unlock</Btn></div>
    </Frame>
  );
}

function Broker() {
  return (
    <Frame caption="Accounts → Connect broker">
      <Title>Connect broker</Title>
      <div className="mx-3 mt-3 flex rounded-full bg-white p-1 text-center text-[10px] font-semibold">
        <span className="flex-1 rounded-full py-1 text-[#8A94A6]">MT4</span>
        <span className="flex-1 rounded-full bg-violet py-1 text-white">MT5</span>
      </div>
      <div className="mx-3 mt-3 space-y-2.5">
        <div>
          <p className="mb-1 text-[9px] font-semibold uppercase tracking-wider text-[#8A94A6]">Server</p>
          <div className="flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-[10.5px] ring-2 ring-violet"><Search size={11} className="text-[#8A94A6]" />YourBroker-MT5Real</div>
        </div>
        <Field label="Login" value="12345678" />
        <Field label="Trading password" value="••••••••" />
      </div>
      <div className="flex-1" />
      <div className="mx-3 mb-5"><Btn>Connect</Btn></div>
    </Frame>
  );
}

function Toggle({ on = true }: { on?: boolean }) {
  return (
    <span className={`relative h-[18px] w-[30px] rounded-full ${on ? "bg-[#34C759]" : "bg-[#E3E6EE]"}`}>
      <span className={`absolute top-[2px] h-[14px] w-[14px] rounded-full bg-white shadow ${on ? "left-[14px]" : "left-[2px]"}`} />
    </span>
  );
}

function Row({ label, sub, right }: { label: string; sub?: string; right: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between border-b border-[#EEF0F5] px-3 py-2.5 last:border-0">
      <div>
        <p className="font-semibold">{label}</p>
        {sub && <p className="font-mono text-[9px] text-[#8A94A6]">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

function Symbols() {
  return (
    <Frame caption="Pairs → switch on and check spelling">
      <Title>Pairs</Title>
      <div className="mx-3 mt-3 rounded-2xl bg-white">
        <Row label="Gold" sub="XAUUSD.m" right={<Toggle />} />
        <Row label="US30" sub=".US30." right={<Toggle />} />
        <Row label="EURUSD" sub="EURUSD.m" right={<Toggle on={false} />} />
        <Row label="NAS100" sub=".USTECH." right={<Toggle on={false} />} />
      </div>
      <div className="flex-1" />
      <div className="mx-3 mb-5"><Btn>Save</Btn></div>
    </Frame>
  );
}

function Risk() {
  return (
    <Frame caption="Settings → Risk">
      <Title>Risk</Title>
      <div className="mx-3 mt-3 rounded-2xl bg-white">
        <Row label="Risk per trade" right={<span className="font-semibold text-violet">1%</span>} />
        <Row label="Max open positions" right={<span className="font-semibold text-violet">3</span>} />
        <Row label="Daily profit target" right={<span className="text-[#6E6E73]">R500</span>} />
        <Row label="Daily loss limit" right={<span className="text-[#6E6E73]">R300</span>} />
        <Row label="Stop when hit" right={<Toggle />} />
      </div>
      <p className="mx-4 mt-3 text-[9.5px] leading-snug text-[#8A94A6]">Lots are sized from your real balance and this risk.</p>
    </Frame>
  );
}

function Auto() {
  return (
    <Frame caption="Settings → Auto-execute on">
      <Title>Settings</Title>
      <div className="mx-3 mt-3 rounded-2xl bg-white ring-2 ring-violet">
        <Row label="Auto-execute signals" right={<Toggle />} />
      </div>
      <div className="mx-3 mt-3 rounded-2xl bg-white">
        <Row label="Licence key" right={<ChevronRight size={12} className="text-[#8A94A6]" />} />
        <Row label="Switch robot" right={<ChevronRight size={12} className="text-[#8A94A6]" />} />
        <Row label="Notifications" right={<ChevronRight size={12} className="text-[#8A94A6]" />} />
      </div>
      <p className="mx-4 mt-3 text-[9.5px] leading-snug text-[#8A94A6]">Trades are placed from our servers. Your phone can be locked.</p>
    </Frame>
  );
}

function Notify() {
  return (
    <Frame caption="Settings → Notifications → Allow">
      <Title>Notifications</Title>
      <div className="mx-3 mt-3 rounded-2xl bg-white">
        <Row label="Allow notifications" right={<Toggle />} />
        <Row label="Quiet hours" sub="22:00 – 06:00" right={<Toggle />} />
      </div>
      <div className="mx-3 mt-4 flex gap-2 rounded-2xl bg-white/90 p-3 shadow-lg">
        <Bell size={14} className="mt-0.5 shrink-0 text-violet" />
        <div>
          <p className="font-semibold">NovaHost</p>
          <p className="text-[10px] text-[#6E6E73]">BUY XAUUSD opened · 0.02 lots</p>
        </div>
      </div>
    </Frame>
  );
}

function Phone() {
  return (
    <Frame caption="New phone → move licence">
      <div className="mx-auto mt-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow"><Plus size={22} className="text-violet" /></div>
      <p className="mt-4 text-center text-[15px] font-bold">Move your licence here?</p>
      <p className="mx-6 mt-1 text-center text-[10px] text-[#6E6E73]">Your key, plan and settings come with you. The old phone is signed out.</p>
      <div className="flex-1" />
      <div className="mx-4 mb-2"><Btn>Move to this phone</Btn></div>
      <p className="mb-5 text-center text-[10.5px] text-[#8A94A6]">Cancel</p>
    </Frame>
  );
}

/** Picture(s) for a guide section, by section id. Null where none helps. */
export function GuideShot({ id }: { id: string }) {
  switch (id) {
    case "install": return <Install />;
    case "pay": return <Pay />;
    case "key": return <Key />;
    case "broker": return <Broker />;
    case "symbols": return <Symbols />;
    case "risk": return <Risk />;
    case "auto": return <Auto />;
    case "notifications": return <Notify />;
    case "daily": return <Shot src="/app/home.png" caption="Home: balance, positions, today" />;
    case "scanner": return <Shot src="/app/scanner.png" caption="The chart scanner" />;
    case "voice": return <Shot src="/app/voice.png" caption="Talk to your robot" />;
    case "phone": return <Phone />;
    default: return null;
  }
}

