import { Plus, Search, Share, SquarePlus } from "lucide-react";

/**
 * Pictures for the setup guide.
 *
 * Real app screenshots (public/app, public/guide) wherever one exists. The
 * guide/*.jpg set was captured from the iOS app with no live data, so empty
 * states show. Three steps stay drawn: Safari's share sheet (not our app),
 * the broker form and the device move, which need a live licence to reach.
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
    case "pay": return <Shot src="/guide/plan.jpg" caption="The Plan screen" />;
    case "key": return <Shot src="/guide/unlock.jpg" caption="Unlock: type or paste your key" />;
    case "broker": return <Broker />;
    case "symbols": return <Shot src="/guide/pairs.jpg" caption="Trading Symbols" />;
    case "risk": return <Shot src="/guide/pairs.jpg" caption="Trade calculator: risk per trade" />;
    case "auto": return <Shot src="/guide/settings.jpg" caption="Settings → Trading" />;
    case "notifications": return <Shot src="/guide/settings.jpg" caption="Settings → Notifications" />;
    case "daily": return <Shot src="/app/home.png" caption="Home: balance, positions, today" />;
    case "scanner": return <Shot src="/app/scanner.png" caption="The chart scanner" />;
    case "voice": return <Shot src="/app/voice.png" caption="Talk to your robot" />;
    case "phone": return <Phone />;
    default: return null;
  }
}

