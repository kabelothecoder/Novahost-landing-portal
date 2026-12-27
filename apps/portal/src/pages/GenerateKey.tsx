import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Key, Download, Copy, Eye, Bot, Coins, Plus, Loader2, Mail } from "lucide-react";
import { LicenseKeyCard } from "@/components/LicenseKeyCard";
import { novaHost } from "@/integrations/novahost/client";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Product {
  id: string;
  code: string;
  name: string;
  description: string | null;
  avatar_url: string | null;
  accent_color: string | null;
}

interface GeneratedKey {
  id: string;
  username: string;
  ea: string;
  eaName: string;
  plan: string;
  licenseKey: string;
  createdAt: string;
  status: "active" | "pending" | "expired";
  accentColor: string | null;
  artUrl: string | null;
  description: string | null;
}

interface GeneratedBatch {
  batchId: string | null;
  label: string;
  eaName: string;
  planName: string;
  keys: { licenseKey: string; username: string; expiresAt: string | null }[];
}

interface QuotaState {
  used: number;
  /** Null means unlimited -- there is no ceiling to check against. */
  limit: number | null;
}

interface PendingRequest {
  id: string;
  requested: number;
}

const AVAILABLE_SYMBOLS = [
  "EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "XAGUSD", 
  "NAS100", "US30", "SPX500", "BTCUSD", "ETHUSD", "VIX"
];


// ─── Main Page ────────────────────────────────────────────────────────────────

export default function GenerateKey() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [formData, setFormData] = useState<{ username: string; ea: string; plan: string; confirmed: boolean }>({ username: "", ea: "", plan: "", confirmed: false });
  const [productOptions, setProductOptions] = useState<Product[]>([]);
  const [availablePlans, setAvailablePlans] = useState<{ id: string; code: string; name: string; duration_days: number | null }[]>([]);
  const [recentKeys, setRecentKeys] = useState<GeneratedKey[]>([]);
  const [lastKey, setLastKey] = useState<GeneratedKey | null>(null);
  const [lastBatch, setLastBatch] = useState<GeneratedBatch | null>(null);
  const [count, setCount] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);

  const [userId, setUserId] = useState<string | null>(null);

  // How many keys this mentor may hold, and whether they already have an
  // outstanding ask for more. Refreshed after every successful generation and
  // every request, so it never has to be trusted to stay right on its own.
  const [quota, setQuota] = useState<QuotaState | null>(null);
  const [pendingRequest, setPendingRequest] = useState<PendingRequest | null>(null);
  const [requestDialogOpen, setRequestDialogOpen] = useState(false);
  const [requestAmount, setRequestAmount] = useState(50);
  const [requestReason, setRequestReason] = useState("");
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);

  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [emailTargetKey, setEmailTargetKey] = useState<GeneratedKey | null>(null);
  const [destinationEmail, setDestinationEmail] = useState("");
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  const { toast } = useToast();

  // Load User
  useEffect(() => {
    (async () => {
      const { data: { user } } = await novaHost.auth.getUser();
      if (!user) return;
      setUserId(user.id);
    })();
  }, []);

  // Shimmer
  useEffect(() => {
    const t = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(t);
  }, []);

  // Load products
  useEffect(() => {
    if (!userId) return;
    (async () => {
      const { data, error } = await novaHost
        .from("expert_advisors")
        .select("id, code, name, description, avatar_url, accent_color")
        .eq("user_id", userId)
        .order("name", { ascending: true });
      if (error) { toast({ title: "Error", description: "Failed to load products", variant: "destructive" }); return; }
      setProductOptions(data ?? []);
    })();
  }, [userId, toast]);

  // Load plans when EA changes
  useEffect(() => {
    (async () => {
      if (!formData.ea) { setAvailablePlans([]); return; }
      const selected = productOptions.find(p => p.code === formData.ea || p.name === formData.ea);
      if (!selected) return;
      // Shortest commitment first, Lifetime last: duration_days is null for
      // Lifetime, and nullsFirst: false is what puts a null last in ascending
      // order instead of first.
      const { data, error } = await novaHost
        .from("plans")
        .select("id, code, name, duration_days")
        .eq("product_id", selected.id)
        .order("duration_days", { ascending: true, nullsFirst: false });
      if (!error) setAvailablePlans(data ?? []);
    })();
  }, [formData.ea, productOptions]);

  // Credits system disabled for direct monthly subscription model

  // How many keys this mentor has against how many they are allowed, plus
  // whether they already have a request an admin hasn't decided on yet.
  // Pulled straight from the tables (both are owner-scoped by RLS) rather
  // than through an edge function, since a mentor reading their own row
  // needs no elevated privilege.
  const loadQuota = useCallback(async () => {
    if (!userId) return;
    const [{ data: profile }, { count: used }] = await Promise.all([
      novaHost.from("profiles").select("license_quota").eq("id", userId).maybeSingle(),
      novaHost.from("licenses").select("id", { count: "exact", head: true }).eq("user_id", userId),
    ]);
    setQuota({ used: used ?? 0, limit: profile?.license_quota ?? null });

    const { data: pending } = await novaHost
      .from("license_key_requests")
      .select("id, requested")
      .eq("mentor_id", userId)
      .eq("status", "pending")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    setPendingRequest(pending ?? null);
  }, [userId]);

  useEffect(() => { loadQuota(); }, [loadQuota]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (productOptions.length === 0) {
      toast({ title: "Error", description: "You must create an EA first under 'Manage EAs' before generating a license key.", variant: "destructive" });
      return;
    }
    if (!formData.username || !formData.ea || !formData.plan || !formData.confirmed) {
      toast({ title: "Error", description: "Please fill in all fields and confirm the details.", variant: "destructive" });
      return;
    }
    
    // direct subscription license generation bypass

    // Derive robot metadata from selected EA
    const selectedProduct = productOptions.find(p => p.code === formData.ea);
    const eaDisplayName = selectedProduct?.name ?? formData.ea;
    const planDisplayName = availablePlans.find(p => p.code === formData.plan)?.name ?? formData.plan;

    const safeCount = Math.min(100, Math.max(1, Math.floor(count) || 1));
    const isBatch = safeCount > 1;

    setIsGenerating(true);
    try {
      const { data: rpcResponse, error } = await novaHost.functions.invoke("generate-license", {
        body: {
          ea: formData.ea,
          plan: formData.plan,
          username: formData.username,
          count: safeCount,
          // The one text field means two things depending on count: a
          // single key's username, or a whole batch's label. The backend
          // only reads `label` when count > 1, so sending it unconditionally
          // is harmless and keeps this call simple either way.
          label: formData.username,
          is_master: false, // Explicitly false for new keys
          metadata: {
            // The robot own accent, not a hash of its name. `robot_type` was also
            // written here — a strategy word chosen by hashing the display name,
            // stored on every licence and read by nothing.
            primary_color: selectedProduct?.accent_color ?? null,
            product_id: selectedProduct?.id,
            avatar: eaDisplayName,
            name: eaDisplayName,
          },
        },
      });

      if (error || !rpcResponse || rpcResponse.error) {
        // invoke() puts a non-2xx body inside `error`, not `data`, so the
        // function's own reason ("EA (product) not found") would otherwise be
        // replaced by the SDK's generic "Edge Function returned a non-2xx
        // status code" -- dig it back out of the response the SDK stashed.
        const detail = error
          ? await (error as { context?: Response }).context?.clone()?.json().catch(() => null)
          : null;
        const msg = rpcResponse?.error || detail?.error || error?.message || "Failed to generate key. Check credits.";
        toast({ title: "Error", description: msg, variant: "destructive" });
        return;
      }

      type InsertedLicense = {
        id: string; license_key: string; issued_at: string; expires_at: string | null;
        status: string; metadata?: { username?: string };
      };
      const insertedKeys: InsertedLicense[] = rpcResponse.licenses ?? [rpcResponse.license];

      const asGeneratedKeys: GeneratedKey[] = insertedKeys.map(k => ({
        id: k.id,
        username: k.metadata?.username ?? formData.username,
        ea: formData.ea,
        eaName: eaDisplayName,
        plan: formData.plan,
        licenseKey: k.license_key,
        createdAt: new Date(k.issued_at).toLocaleString(),
        status: (k.status as GeneratedKey["status"]) || 'active',
        accentColor: selectedProduct?.accent_color ?? null,
        artUrl: selectedProduct?.avatar_url ?? null,
        description: selectedProduct?.description ?? null,
      }));

      setRecentKeys(prev => [...asGeneratedKeys, ...prev]);

      if (isBatch) {
        setLastKey(null);
        setLastBatch({
          batchId: rpcResponse.batch_id ?? null,
          label: formData.username,
          eaName: eaDisplayName,
          planName: planDisplayName,
          keys: insertedKeys.map(k => ({
            licenseKey: k.license_key,
            username: k.metadata?.username ?? "",
            expiresAt: k.expires_at,
          })),
        });
        toast({ title: "Keys generated!", description: `${insertedKeys.length} license keys ready for ${eaDisplayName}` });
      } else {
        setLastBatch(null);
        setLastKey(asGeneratedKeys[0]);
        toast({ title: "Key Generated!", description: `License ready for ${asGeneratedKeys[0].username} — ${eaDisplayName}` });
      }

      // Subscription model does not track credit balance

      setFormData({ username: "", ea: "", plan: "", confirmed: false });
      setCount(1);
      loadQuota();
      try { (await import("@/lib/notify")).playNotificationSound(); } catch {}
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadBatchCsv = useCallback(() => {
    if (!lastBatch) return;
    const header = ["Key", "Username", "Robot", "Plan", "Expires"];
    const rows = lastBatch.keys.map(k => [
      k.licenseKey,
      k.username,
      lastBatch.eaName,
      lastBatch.planName,
      k.expiresAt ? new Date(k.expiresAt).toLocaleDateString() : "Lifetime",
    ]);
    // Quote every cell and escape embedded quotes -- a comma or a quote
    // inside a batch label would otherwise silently shift columns.
    const csv = [header, ...rows]
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(lastBatch.label || "keys").replace(/[^a-z0-9]+/gi, "_")}_keys.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [lastBatch]);

  const handleRequestMore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || requestAmount < 1) return;
    setIsSubmittingRequest(true);
    try {
      const { data, error } = await novaHost
        .from("license_key_requests")
        .insert({ mentor_id: userId, requested: requestAmount, reason: requestReason.trim() || null })
        .select("id, requested")
        .single();
      if (error) throw error;
      setPendingRequest(data);
      setRequestDialogOpen(false);
      setRequestReason("");
      toast({ title: "Request sent", description: `Asked for ${requestAmount} more keys. An admin will review it.` });
    } catch (err: any) {
      toast({ title: "Could not send request", description: err.message || "Please try again.", variant: "destructive" });
    } finally {
      setIsSubmittingRequest(false);
    }
  };

  const copyKey = useCallback((key: string) => {
    navigator.clipboard.writeText(key);
    toast({ title: "Copied!", description: "Key Generated! Copy to your Mobile App to activate." });
  }, [toast]);

  const triggerEmailModal = useCallback((key: GeneratedKey) => {
    setEmailTargetKey(key);
    setDestinationEmail("");
    setEmailModalOpen(true);
  }, []);

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destinationEmail.trim() || !emailTargetKey) {
      toast({ title: "Validation Error", description: "Please enter a valid email address.", variant: "destructive" });
      return;
    }

    setIsSendingEmail(true);
    try {
      const { data, error } = await novaHost.functions.invoke("send-license-email", {
        body: {
          licenseKey: emailTargetKey.licenseKey,
          email: destinationEmail.trim(),
          eaName: emailTargetKey.eaName,
          planName: emailTargetKey.plan,
        }
      });

      if (error || !data || data.error) {
        // invoke() puts a non-2xx body inside `error`, not `data`, so the
        // function's own reason ("Email sender is not configured", "That
        // licence key does not belong to you") was being replaced by the
        // SDK's generic "Edge Function returned a non-2xx status code" --
        // dig it back out of the response the SDK stashed on the error,
        // same as handleSubmit above does for generate-license.
        const detail = error
          ? await (error as { context?: Response }).context?.clone()?.json().catch(() => null)
          : null;
        const msg = data?.error || detail?.error || error?.message || "Failed to dispatch email";
        throw new Error(msg);
      }

      // The function has never returned a `simulated` field -- it either
      // sends through Resend or returns an error -- so there was only ever
      // one real outcome to report here.
      toast({
        title: "Email Sent!",
        description: `License key emailed successfully to ${destinationEmail.trim()}`
      });
      setEmailModalOpen(false);
    } catch (err: any) {
      console.error(err);
      toast({ 
        title: "Send Failed", 
        description: err.message || "Failed to dispatch email", 
        variant: "destructive" 
      });
    } finally {
      setIsSendingEmail(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":  return <Badge className="bg-success/10 text-success border-success/20">Active</Badge>;
      case "pending": return <Badge className="bg-warning/10 text-warning border-warning/20">Pending</Badge>;
      case "expired": return <Badge variant="destructive">Expired</Badge>;
      default:        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-8 animate-fade-in">
        <div className="animate-scale-in">
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <Card className="animate-scale-in glass-card" style={{ animationDelay: "150ms" }}>
          <CardHeader><Skeleton className="h-6 w-32" /></CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-24" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Generate License Key</h1>
          <p className="text-muted-foreground">Create new license keys for Expert Advisors</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {quota && (
            <div className="flex items-center gap-2 bg-foreground/5 backdrop-blur-md rounded-xl p-2 px-4 border border-border shadow-sm glass-card text-xs font-mono uppercase tracking-widest text-primary font-bold">
              <Coins className="w-3.5 h-3.5" />
              {quota.limit === null ? "Unlimited keys" : `${quota.used} of ${quota.limit} keys used`}
            </div>
          )}
          {quota && quota.limit !== null && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5"
              disabled={!!pendingRequest}
              onClick={() => { setRequestAmount(50); setRequestDialogOpen(true); }}
            >
              <Plus className="h-3.5 w-3.5" />
              {pendingRequest ? `Request pending (${pendingRequest.requested})` : "Request more keys"}
            </Button>
          )}
        </div>
      </div>

      {/* Form Card */}
      <Card className="bg-gradient-card border-border glass-card">
        <CardHeader className="flex flex-row items-center gap-4">
          <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center">
            <Key className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <CardTitle>New License Key</CardTitle>
            <p className="text-sm text-muted-foreground">Fill in the details to generate a new license</p>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="username">{count > 1 ? "Batch label" : "Username"}</Label>
                <Input
                  id="username"
                  value={formData.username}
                  onChange={e => setFormData(prev => ({ ...prev, username: e.target.value }))}
                  placeholder={count > 1 ? "e.g. September cohort" : "Enter username"}
                  className="bg-background/50 backdrop-blur-sm"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="count">How many</Label>
                <Input
                  id="count"
                  type="number"
                  min={1}
                  max={100}
                  value={count}
                  onChange={e => {
                    const n = Number(e.target.value);
                    setCount(Number.isFinite(n) ? Math.min(100, Math.max(1, Math.floor(n))) : 1);
                  }}
                  className="bg-background/50 backdrop-blur-sm"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="ea">Expert Advisor</Label>
                <Select value={formData.ea} onValueChange={value => setFormData(prev => ({ ...prev, ea: value, plan: "" }))}>
                  <SelectTrigger className="bg-background/50 backdrop-blur-sm">
                    <SelectValue placeholder="Select EA" />
                  </SelectTrigger>
                  <SelectContent className="glass-modal">
                    {productOptions.map(p => (
                      <SelectItem key={p.code} value={p.code}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="plan">Plan</Label>
              <Select value={formData.plan} onValueChange={value => setFormData(prev => ({ ...prev, plan: value }))}>
                <SelectTrigger className="bg-background/50 backdrop-blur-sm">
                  <SelectValue placeholder={formData.ea ? "Select plan" : "Select an EA first"} />
                </SelectTrigger>
                <SelectContent className="glass-modal">
                  {availablePlans.map(p => (
                    <SelectItem key={p.code} value={p.code}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {/* Symbols configuration has been moved directly to Manage EA profile settings */}

            <div className="flex items-center space-x-2 pt-2">
              <Checkbox
                id="confirm"
                checked={formData.confirmed}
                onCheckedChange={checked => setFormData(prev => ({ ...prev, confirmed: checked as boolean }))}
                disabled={productOptions.length === 0}
              />
              <Label htmlFor="confirm" className={`text-sm cursor-pointer ${productOptions.length === 0 ? "text-muted-foreground cursor-not-allowed" : "text-foreground/80"}`}>
                I verify the details above for activation.
              </Label>
            </div>

            {productOptions.length === 0 && (
              <div className="flex items-start gap-3 rounded-lg border border-warning/30 bg-warning/10 p-4 text-sm">
                <Bot className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-warning dark:text-warning">No Expert Advisors Found</p>
                  <p className="text-xs text-warning/80 dark:text-warning/80 mt-1">
                    You cannot generate a license key because there are no Expert Advisors registered in the database. Please create an EA first under <span className="underline cursor-pointer font-bold" onClick={() => navigate("/manage")}>Manage EAs</span>.
                  </p>
                </div>
              </div>
            )}

            <Button
              type="submit"
              disabled={productOptions.length === 0 || isGenerating}
              className="w-full md:w-auto shadow-[0_4px_15px_rgba(59,130,246,0.3)] hover:shadow-[0_4px_20px_rgba(59,130,246,0.5)] disabled:opacity-50 disabled:shadow-none transition-all"
            >
              {isGenerating ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Generating...
                </span>
              ) : count > 1 ? (
                `Generate ${count} License Keys`
              ) : (
                "Generate License Key"
              )}
            </Button>
          </form>

          {/*
            The screenshot artefact. Actions sit below the card, never inside
            it, so a mentor's screenshot is the robot and the key and nothing
            else.
          */}
          {lastKey && (
            <div className="mt-8 max-w-lg space-y-3">
              <LicenseKeyCard
                robotName={lastKey.eaName}
                description={lastKey.description}
                artUrl={lastKey.artUrl}
                accentColor={lastKey.accentColor}
                licenseKey={lastKey.licenseKey}
              />

              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                  onClick={() => copyKey(lastKey.licenseKey)}
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy key
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                  onClick={() => triggerEmailModal(lastKey)}
                >
                  <Mail className="h-3.5 w-3.5" />
                  Email key
                </Button>
              </div>

              <p className="text-xs text-muted-foreground">
                Paste this key into the NovaHost app to activate.
              </p>
            </div>
          )}

          {lastBatch && (
            <div className="mt-8 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-border bg-foreground/5 p-4">
                <div>
                  <p className="text-sm font-bold text-foreground">{lastBatch.keys.length} keys generated — {lastBatch.label}</p>
                  <p className="text-xs text-muted-foreground">{lastBatch.eaName} • {lastBatch.planName}</p>
                </div>
                <Button type="button" variant="outline" size="sm" className="gap-1.5" onClick={downloadBatchCsv}>
                  <Download className="h-3.5 w-3.5" />
                  Download CSV
                </Button>
              </div>
              <div className="rounded-md border border-border/50 overflow-hidden bg-background/20 backdrop-blur-sm max-h-96 overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30 hover:bg-muted/30">
                      <TableHead className="font-medium">Key</TableHead>
                      <TableHead className="font-medium">Username</TableHead>
                      <TableHead className="font-medium">Expires</TableHead>
                      <TableHead className="w-12"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lastBatch.keys.map(k => (
                      <TableRow key={k.licenseKey}>
                        <TableCell><code className="text-xs font-mono">{k.licenseKey}</code></TableCell>
                        <TableCell className="text-sm">{k.username}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {k.expiresAt ? new Date(k.expiresAt).toLocaleDateString() : "Lifetime"}
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" className="w-6 h-6 hover:bg-muted" onClick={() => copyKey(k.licenseKey)}>
                            <Copy className="w-3 h-3 text-muted-foreground" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Keys Table */}
      {recentKeys.length > 0 && (
      <Card className="bg-gradient-card border-border glass-card">
        <CardHeader>
          <CardTitle>Recent Keys (Session)</CardTitle>
          <p className="text-sm text-muted-foreground">Keys generated in this session</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Mobile View Layout (Stack cards vertically, no horizontal scrolling) */}
            <div className="grid grid-cols-1 gap-4 md:hidden">
              {recentKeys.map(key => (
                <div 
                  key={key.id} 
                  className="p-5 rounded-2xl border border-border bg-foreground/5 flex flex-col justify-between space-y-4"
                  style={{ borderLeft: `4px solid ${key.accentColor ?? "hsl(var(--border))"}` }}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-foreground font-bold text-base">{key.username}</h3>
                        <p className="text-xs text-muted-foreground mt-0.5">{key.eaName} • {key.plan}</p>
                      </div>
                      {getStatusBadge(key.status)}
                    </div>
                    
                    <div className="flex items-center gap-2 bg-foreground/5 border border-border rounded-xl px-3.5 py-2.5 justify-between">
                      <code className="text-xs font-mono font-bold text-foreground/95 tracking-wider break-all">{key.licenseKey}</code>
                      <div className="flex gap-1 shrink-0">
                        <Button variant="ghost" size="icon" className="w-8 h-8 hover:bg-foreground/5" onClick={() => copyKey(key.licenseKey)}>
                          <Copy className="w-4 h-4 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="icon" className="w-8 h-8 hover:bg-foreground/5" onClick={() => triggerEmailModal(key)}>
                          <Mail className="w-4 h-4 text-primary" />
                        </Button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center pt-1 text-xs">
                    <span className="text-muted-foreground font-mono">Created: {key.createdAt}</span>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-8 text-xs text-primary hover:text-primary-glow font-bold gap-1 px-3 hover:bg-foreground/5 rounded-xl"
                      onClick={() => navigate(`/license-details/${key.licenseKey}`)}
                    >
                      <Eye className="w-3.5 h-3.5" /> Details
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View Layout (md and larger) */}
            <div className="hidden md:block rounded-md border border-border/50 overflow-hidden bg-background/20 backdrop-blur-sm">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30 hover:bg-muted/30">
                      <TableHead className="font-medium min-w-[120px]">Username</TableHead>
                      <TableHead className="font-medium min-w-[180px] hidden sm:table-cell">Expert Advisor</TableHead>
                      <TableHead className="font-medium min-w-[120px]">Plan</TableHead>
                      <TableHead className="font-medium min-w-[200px]">License Key</TableHead>
                      <TableHead className="font-medium min-w-[120px] hidden md:table-cell">Created</TableHead>
                      <TableHead className="font-medium min-w-[80px]">Status</TableHead>
                      <TableHead className="w-12"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentKeys.map(key => (
                      <TableRow key={key.id} className="hover:bg-muted/50 transition-colors border-border/30">
                        <TableCell className="font-medium">
                          <div>
                            <div>{key.username}</div>
                            <div className="text-xs text-muted-foreground sm:hidden">{key.eaName}</div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <div className="flex items-center gap-2">
                            <div
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ background: key.accentColor ?? "hsl(var(--muted-foreground))" }}
                            />
                            {key.eaName}
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-foreground/80">{key.plan}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <code className="text-xs bg-background/50 border border-border/30 px-2 py-1 rounded font-mono">{key.licenseKey}</code>
                            <Button variant="ghost" size="icon" className="w-6 h-6 hover:bg-muted" onClick={() => copyKey(key.licenseKey)}>
                              <Copy className="w-3 h-3 text-muted-foreground" />
                            </Button>
                            <Button variant="ghost" size="icon" className="w-6 h-6 hover:bg-muted" onClick={() => triggerEmailModal(key)}>
                              <Mail className="w-3 h-3 text-primary" />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm hidden md:table-cell">{key.createdAt}</TableCell>
                        <TableCell>{getStatusBadge(key.status)}</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon" className="w-6 h-6 hover:bg-muted"
                              onClick={() => navigate(`/license-details/${key.licenseKey}`)}>
                              <Eye className="w-3 h-3 text-muted-foreground" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      )}

      {/* Email Dispatch Modal */}
      <Dialog open={emailModalOpen} onOpenChange={setEmailModalOpen}>
        <DialogContent className="glass-modal border-border max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5 text-primary" /> Email License Key
            </DialogTitle>
            <DialogDescription className="text-foreground/60">
              Send the custom activation key directly to the user's inbox.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSendEmail} className="space-y-4 mt-2">
            <div className="space-y-2">
              <Label htmlFor="destination-email" className="text-xs text-foreground/80">Destination Email Address</Label>
              <Input
                id="destination-email"
                type="email"
                required
                value={destinationEmail}
                onChange={e => setDestinationEmail(e.target.value)}
                placeholder="user@example.com"
                className="bg-foreground/5 border-border text-foreground text-sm"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button 
                type="button" 
                variant="outline" 
                className="bg-foreground/5 border-border text-foreground rounded-xl"
                onClick={() => setEmailModalOpen(false)}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={isSendingEmail}
                className="bg-primary text-primary-foreground rounded-xl shadow-lg shadow-primary/20"
              >
                {isSendingEmail ? (
                  <>Sending...</>
                ) : (
                  <>Send Email</>
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Request More Keys Modal */}
      <Dialog open={requestDialogOpen} onOpenChange={setRequestDialogOpen}>
        <DialogContent className="glass-modal border-border max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary" /> Request More Keys
            </DialogTitle>
            <DialogDescription className="text-foreground/60">
              An admin will review this and decide how many to grant.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRequestMore} className="space-y-4 mt-2">
            <div className="space-y-2">
              <Label htmlFor="request-amount" className="text-xs text-foreground/80">How many more</Label>
              <Input
                id="request-amount"
                type="number"
                min={1}
                max={1000}
                required
                value={requestAmount}
                onChange={e => setRequestAmount(Math.max(1, Math.floor(Number(e.target.value)) || 1))}
                className="bg-foreground/5 border-border text-foreground text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="request-reason" className="text-xs text-foreground/80">Reason (optional)</Label>
              <Textarea
                id="request-reason"
                value={requestReason}
                onChange={e => setRequestReason(e.target.value)}
                placeholder="e.g. running a 100-student cohort in October"
                className="bg-foreground/5 border-border text-foreground text-sm"
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                className="bg-foreground/5 border-border text-foreground rounded-xl"
                onClick={() => setRequestDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmittingRequest}
                className="bg-primary text-primary-foreground rounded-xl shadow-lg shadow-primary/20"
              >
                {isSubmittingRequest ? "Sending..." : "Send Request"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}