import { useCallback, useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { Trash2 } from "lucide-react";
import { novaHost } from "@/integrations/novahost/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/hooks/use-toast";
import { ScoreRing } from "@/components/ScoreRing";
import { PLAYBOOK } from "@/lib/playbook";
import { fetchAffiliateSummary, rand, type AffiliateSummary } from "@/lib/affiliate";

/**
 * Mentor Business Suite: ad spend with CAC/ROAS, a content calendar, and
 * community challenges. Rows are owner-scoped by RLS (mentor_id = auth.uid()).
 * Sales and commission come from the affiliate edge function -- never counted here.
 */

// The new tables are not in the generated types yet.
const db = novaHost as unknown as SupabaseClient;
type Row = Record<string, string | number | null> & { id: string; scores?: Record<string, number> };

type Field = { key: string; label: string; type?: string; options?: string[] };

function useTable(table: string, order: string) {
  const [rows, setRows] = useState<Row[]>([]);
  const load = useCallback(async () => {
    const { data, error } = await db.from(table).select("*").order(order, { ascending: false });
    if (error) toast({ title: "Could not load", description: error.message, variant: "destructive" });
    else setRows((data ?? []) as Row[]);
  }, [table, order]);
  useEffect(() => { void load(); }, [load]);
  const add = async (values: Record<string, string>) => {
    const clean = Object.fromEntries(Object.entries(values).filter(([, v]) => v !== ""));
    const { error } = await db.from(table).insert(clean);
    if (error) { toast({ title: "Not saved", description: error.message, variant: "destructive" }); return false; }
    await load();
    return true;
  };
  const remove = async (id: string) => {
    const { error } = await db.from(table).delete().eq("id", id);
    if (error) toast({ title: "Not deleted", description: error.message, variant: "destructive" });
    else await load();
  };
  const update = async (id: string, patch: Record<string, unknown>) => {
    const { error } = await db.from(table).update(patch).eq("id", id);
    if (error) toast({ title: "Not updated", description: error.message, variant: "destructive" });
    else await load();
  };
  return { rows, add, remove, update };
}

function AddForm({ fields, onAdd, preset }: { fields: Field[]; onAdd: (v: Record<string, string>) => Promise<boolean>; preset?: Record<string, string> }) {
  const empty = Object.fromEntries(fields.map((f) => [f.key, f.options?.[0] ?? ""]));
  const [v, setV] = useState<Record<string, string>>(empty);
  useEffect(() => { if (preset) setV({ ...empty, ...preset }); }, [preset]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <form
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
      onSubmit={async (e) => { e.preventDefault(); if (await onAdd(v)) setV(empty); }}
    >
      {fields.map((f) => (
        <label key={f.key} className="space-y-1 text-[13px]">
          <span className="text-muted-foreground">{f.label}</span>
          {f.options ? (
            <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={v[f.key]} onChange={(e) => setV({ ...v, [f.key]: e.target.value })}>
              {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          ) : (
            <Input type={f.type ?? "text"} value={v[f.key]} onChange={(e) => setV({ ...v, [f.key]: e.target.value })} />
          )}
        </label>
      ))}
      <div className="flex items-end"><Button type="submit">Add</Button></div>
    </form>
  );
}

function RowList({ rows, render, onDelete }: { rows: Row[]; render: (r: Row) => React.ReactNode; onDelete: (id: string) => void }) {
  if (!rows.length) return <p className="text-sm text-muted-foreground">Nothing here yet.</p>;
  return (
    <ul className="divide-y divide-border rounded-lg border border-border">
      {rows.map((r) => (
        <li key={r.id} className="flex items-center gap-3 px-4 py-3 text-sm">
          <div className="min-w-0 flex-1">{render(r)}</div>
          <Button variant="ghost" size="icon" aria-label="Delete" onClick={() => onDelete(r.id)}><Trash2 className="h-4 w-4" /></Button>
        </li>
      ))}
    </ul>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="bg-card px-5 py-4">
      <p className="section-label">{label}</p>
      <p className="tabular mt-1.5 text-2xl font-semibold">{value}</p>
      {hint && <p className="mt-1 text-[12px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

const today = () => new Date().toISOString().slice(0, 10);

const CHANNELS = ["tiktok", "meta", "google", "influencer", "other"];

/** Monthly budget per channel vs this month's spend, and a new-client target ring. */
function Goals({ spendBy, newSubs }: { spendBy: Record<string, number>; newSubs: number | null }) {
  const [budgets, setBudgets] = useState<Record<string, string>>({});
  const [target, setTarget] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    db.from("mentor_business_goals").select("budgets, sales_target").maybeSingle().then(({ data, error }) => {
      if (error) { toast({ title: "Could not load goals", description: error.message, variant: "destructive" }); return; }
      if (!data) return;
      setBudgets(Object.fromEntries(Object.entries(data.budgets ?? {}).map(([k, v]) => [k, String(v)])));
      setTarget(data.sales_target == null ? "" : String(data.sales_target));
    });
  }, []);
  const save = async () => {
    setSaving(true);
    const clean = Object.fromEntries(Object.entries(budgets).filter(([, v]) => v !== "").map(([k, v]) => [k, Number(v)]));
    const { data: { user } } = await novaHost.auth.getUser();
    const { error } = await db.from("mentor_business_goals").upsert({
      mentor_id: user?.id, budgets: clean, sales_target: target === "" ? null : Number(target), updated_at: new Date().toISOString(),
    });
    setSaving(false);
    toast(error ? { title: "Not saved", description: error.message, variant: "destructive" } : { title: "Goals saved" });
  };
  const goal = Number(target) || 0;
  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Monthly budgets and target</CardTitle></CardHeader>
      <CardContent className="grid gap-6 md:grid-cols-[1fr_auto]">
        <div className="space-y-3">
          {CHANNELS.map((c) => {
            const budget = Number(budgets[c]) || 0;
            const spent = spendBy[c] ?? 0;
            const pct = budget > 0 ? Math.min(100, (spent / budget) * 100) : 0;
            return (
              <div key={c} className="space-y-1 text-sm">
                <div className="flex items-center gap-3">
                  <span className="w-24 capitalize">{c}</span>
                  <Input type="number" min={0} className="h-8 w-28" placeholder="Budget R" aria-label={`${c} monthly budget`}
                    value={budgets[c] ?? ""} onChange={(e) => setBudgets({ ...budgets, [c]: e.target.value })} />
                  <span className="tabular text-muted-foreground">{rand(spent)}{budget > 0 ? ` of ${rand(budget)}` : " spent"}</span>
                </div>
                {budget > 0 && (
                  <div className="ml-[6.75rem] h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className={spent > budget ? "h-full bg-destructive" : "h-full bg-primary"} style={{ width: `${pct}%` }} />
                  </div>
                )}
              </div>
            );
          })}
          <div className="flex items-center gap-3 pt-2 text-sm">
            <span className="w-24">Client target</span>
            <Input type="number" min={0} className="h-8 w-28" placeholder="e.g. 20" aria-label="Monthly new paying clients target"
              value={target} onChange={(e) => setTarget(e.target.value)} />
            <Button size="sm" onClick={save} disabled={saving}>{saving ? "Saving…" : "Save goals"}</Button>
          </div>
        </div>
        {goal > 0 && newSubs != null && (
          <ScoreRing value={newSubs} target={goal} label="new paying clients" caption="this month" />
        )}
      </CardContent>
    </Card>
  );
}

function Sales() {
  const spend = useTable("mentor_ad_spend", "spent_on");
  const [summary, setSummary] = useState<AffiliateSummary | null>(null);
  useEffect(() => { fetchAffiliateSummary().then(setSummary).catch(() => setSummary(null)); }, []);

  const monthStart = today().slice(0, 7);
  const monthSpend = spend.rows
    .filter((r) => String(r.spent_on).startsWith(monthStart))
    .reduce((s, r) => s + Number(r.amount), 0);
  const newSubs = summary?.scoreboard.qualifyingKeysThisMonth ?? 0;
  const earned = summary?.scoreboard.earnedThisMonth ?? 0;
  const cac = newSubs > 0 && monthSpend > 0 ? rand(monthSpend / newSubs) : "—";
  const roas = monthSpend > 0 && summary ? `${(earned / monthSpend).toFixed(2)}x` : "—";

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Ad spend this month" value={rand(monthSpend)} />
        <Stat label="New paying clients" value={summary ? String(newSubs) : "—"} hint="Paid keys this month" />
        <Stat label="Cost per client (CAC)" value={cac} hint="Spend ÷ new paying clients" />
        <Stat label="Return on ad spend" value={roas} hint="Commission earned ÷ spend" />
      </div>
      <Goals
        newSubs={summary ? newSubs : null}
        spendBy={spend.rows
          .filter((r) => String(r.spent_on).startsWith(monthStart))
          .reduce<Record<string, number>>((m, r) => ({ ...m, [String(r.channel)]: (m[String(r.channel)] ?? 0) + Number(r.amount) }), {})}
      />
      <Card>
        <CardHeader><CardTitle className="text-base">Log ad spend</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <AddForm onAdd={spend.add} fields={[
            { key: "spent_on", label: "Date", type: "date" },
            { key: "channel", label: "Channel", options: ["tiktok", "meta", "google", "influencer", "other"] },
            { key: "amount", label: "Amount (R)", type: "number" },
            { key: "note", label: "Note" },
          ]} preset={{ spent_on: today() }} />
          <RowList rows={spend.rows} onDelete={spend.remove} render={(r) => (
            <span>{r.spent_on} · <b className="capitalize">{r.channel}</b> · {rand(Number(r.amount))}{r.note ? ` · ${r.note}` : ""}</span>
          )} />
        </CardContent>
      </Card>
    </div>
  );
}

const CONTENT_STATUSES = ["idea", "scripted", "scheduled", "posted"];

function ContentPlan() {
  const items = useTable("mentor_content_items", "post_on");
  const addTemplate = async (titles: string[]) => {
    const start = new Date();
    for (const [i, title] of titles.entries()) {
      const d = new Date(start); d.setDate(d.getDate() + i);
      await items.add({ post_on: d.toISOString().slice(0, 10), platform: "tiktok", title, status: "idea" });
    }
  };
  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Content calendar</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => addTemplate([
            "Day 1: why I trade with a robot", "Day 2: my results this week", "Day 3: how to set up the app",
            "Day 4: student win", "Day 5: risk rules I follow", "Day 6: live Q&A", "Day 7: join my group",
          ])}>Add “7-day launch” template</Button>
          <Button variant="outline" size="sm" onClick={() => addTemplate(["Weekly results recap"])}>Add “weekly recap”</Button>
        </div>
        <AddForm onAdd={items.add} fields={[
          { key: "post_on", label: "Date", type: "date" },
          { key: "platform", label: "Platform", options: ["tiktok", "instagram", "youtube", "whatsapp", "telegram", "x"] },
          { key: "title", label: "Title" },
          { key: "status", label: "Status", options: CONTENT_STATUSES },
          { key: "link", label: "Link (optional)" },
        ]} preset={{ post_on: today() }} />
        <RowList rows={[...items.rows].reverse()} onDelete={items.remove} render={(r) => (
          <div className="flex flex-wrap items-center gap-2">
            <span className="tabular text-muted-foreground">{r.post_on}</span>
            <span className="capitalize">{r.platform}</span>
            <b>{r.title}</b>
            <select className="h-8 rounded-md border border-input bg-background px-2 text-xs" value={String(r.status)}
              onChange={(e) => items.update(r.id, { status: e.target.value })}>
              {CONTENT_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
            {r.link && <a className="text-primary underline" href={String(r.link)} target="_blank" rel="noreferrer">open</a>}
          </div>
        )} />
      </CardContent>
    </Card>
  );
}

const CHALLENGE_TEMPLATES: Record<string, { name: string; days: number; goal: string; rules: string }> = {
  "30-day consistency": { name: "30-day consistency challenge", days: 30, goal: "Run the robot every trading day", rules: "Post a screenshot daily. Same risk every day." },
  "First-trade week": { name: "First-trade week", days: 7, goal: "Every student places their first trade", rules: "Install, connect broker, first trade within 7 days." },
};

/** Mentor-entered scores, highest first. Saved when a score box loses focus. */
function Leaderboard({ row, onSave }: { row: Row; onSave: (scores: Record<string, number>) => void }) {
  const names = String(row.participants).split(",").map((n) => n.trim()).filter(Boolean);
  const saved = row.scores ?? {};
  const [scores, setScores] = useState<Record<string, number>>(saved);
  const ranked = [...names].sort((a, b) => (saved[b] ?? 0) - (saved[a] ?? 0));
  return (
    <details className="mt-1">
      <summary className="cursor-pointer text-muted-foreground">Leaderboard · {names.length} participants</summary>
      <ol className="mt-2 space-y-1">
        {ranked.map((n, i) => (
          <li key={n} className="flex items-center gap-2">
            <span className="tabular w-6 text-right text-muted-foreground">{i + 1}.</span>
            <span className="flex-1 truncate">{n}</span>
            <Input type="number" className="h-8 w-24" value={scores[n] ?? 0} aria-label={`Score for ${n}`}
              onChange={(e) => setScores({ ...scores, [n]: Number(e.target.value) })}
              onBlur={() => { if ((saved[n] ?? 0) !== (scores[n] ?? 0)) onSave(scores); }} />
          </li>
        ))}
      </ol>
    </details>
  );
}

function Community() {
  const ch = useTable("mentor_challenges", "starts_on");
  const [preset, setPreset] = useState<Record<string, string>>();
  const use = (k: string) => {
    const t = CHALLENGE_TEMPLATES[k];
    const end = new Date(); end.setDate(end.getDate() + t.days);
    setPreset({ name: t.name, goal: t.goal, rules: t.rules, starts_on: today(), ends_on: end.toISOString().slice(0, 10) });
  };
  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Community challenges</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {Object.keys(CHALLENGE_TEMPLATES).map((k) => (
            <Button key={k} variant="outline" size="sm" onClick={() => use(k)}>Use “{k}”</Button>
          ))}
        </div>
        <AddForm onAdd={ch.add} preset={preset} fields={[
          { key: "name", label: "Name" },
          { key: "starts_on", label: "Starts", type: "date" },
          { key: "ends_on", label: "Ends", type: "date" },
          { key: "goal", label: "Goal" },
          { key: "rules", label: "Rules" },
          { key: "participants", label: "Participants (handles, comma separated)" },
          { key: "status", label: "Status", options: ["planned", "running", "finished"] },
        ]} />
        <RowList rows={ch.rows} onDelete={ch.remove} render={(r) => (
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <b>{r.name}</b>
              <span className="tabular text-muted-foreground">{r.starts_on} → {r.ends_on}</span>
              <select className="h-8 rounded-md border border-input bg-background px-2 text-xs" value={String(r.status)}
                onChange={(e) => ch.update(r.id, { status: e.target.value })}>
                {["planned", "running", "finished"].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            {r.goal && <p className="text-muted-foreground">Goal: {r.goal}</p>}
            {r.participants && <Leaderboard row={r} onSave={(scores) => ch.update(r.id, { scores })} />}
          </div>
        )} />
      </CardContent>
    </Card>
  );
}

function Playbook() {
  const content = useTable("mentor_content_items", "post_on");
  const challenges = useTable("mentor_challenges", "starts_on");
  const [added, setAdded] = useState<Set<string>>(new Set());
  const add = async (i: (typeof PLAYBOOK)[number]) => {
    const ok = i.kind === "challenge"
      ? await challenges.add((() => {
          const end = new Date(); end.setDate(end.getDate() + (i.days ?? 30));
          return { name: i.title, starts_on: today(), ends_on: end.toISOString().slice(0, 10), status: "planned" };
        })())
      : await content.add({ post_on: today(), platform: "whatsapp", title: i.title, status: "idea" });
    if (ok) setAdded(new Set(added).add(i.title));
  };
  const groups = [...new Set(PLAYBOOK.map((i) => i.group))];
  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">
        50 ideas to build trust with your students. Post real results only, losses included, and never promise profit.
        Challenges go to Community; everything else goes to your Content plan as an idea.
      </p>
      {groups.map((grp) => (
        <Card key={grp}>
          <CardHeader><CardTitle className="text-base">{grp}</CardTitle></CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {PLAYBOOK.filter((i) => i.group === grp).map((i) => (
                <li key={i.title} className="flex items-center gap-3 py-2 text-sm">
                  <span className="flex-1">{i.title}</span>
                  <Button size="sm" variant="outline" disabled={added.has(i.title)} onClick={() => add(i)}>
                    {added.has(i.title) ? "Added" : "Add"}
                  </Button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function Business() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Business Suite</h1>
        <p className="text-sm text-muted-foreground">Track what your ads cost, plan your content, and run challenges for your students.</p>
      </div>
      <Tabs defaultValue="sales">
        <TabsList>
          <TabsTrigger value="sales">Sales</TabsTrigger>
          <TabsTrigger value="content">Content plan</TabsTrigger>
          <TabsTrigger value="community">Community</TabsTrigger>
          <TabsTrigger value="playbook">Playbook</TabsTrigger>
        </TabsList>
        <TabsContent value="sales"><Sales /></TabsContent>
        <TabsContent value="content"><ContentPlan /></TabsContent>
        <TabsContent value="community"><Community /></TabsContent>
        <TabsContent value="playbook"><Playbook /></TabsContent>
      </Tabs>
    </div>
  );
}
