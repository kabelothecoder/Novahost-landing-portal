import { useState } from "react";
import { Loader2 } from "lucide-react";
import { novaHost, passwordCheckClient } from "@/integrations/novahost/client";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { useToast } from "@/hooks/use-toast";
import { Panel } from "@/components/primitives";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const MIN_LENGTH = 12;

/**
 * Change the password of the admin who is signed in.
 *
 * Asks for the current one first, so a console left open on a desk cannot be
 * taken over by whoever sits down at it.
 */
export default function Password() {
  const { user } = useAdminAuth();
  const { toast } = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const change = async (): Promise<string | null> => {
    if (next.length < MIN_LENGTH) return `Use at least ${MIN_LENGTH} characters.`;
    if (next !== again) return "The two new passwords are not the same.";
    if (next === current) return "The new password is the same as the current one.";

    const check = passwordCheckClient();
    const { error: wrong } = await check.auth.signInWithPassword({ email: user?.email ?? "", password: current });
    if (wrong) return wrong.code === "invalid_credentials" ? "The current password is wrong." : wrong.message;
    await check.auth.signOut({ scope: "local" });

    const { error: refused } = await novaHost.auth.updateUser({ password: next });
    if (refused) {
      return refused.code === "reauthentication_needed"
        ? "You signed in too long ago. Sign out, sign in again, then change the password."
        : refused.message;
    }

    const { error: stillIn } = await novaHost.auth.signOut({ scope: "others" });
    toast({
      title: "Password changed",
      description: stillIn
        ? "Other devices could not be signed out. Change it again to retry."
        : "Every other device was signed out of this account.",
      variant: stillIn ? "destructive" : "default",
    });
    setCurrent("");
    setNext("");
    setAgain("");
    return null;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      setError(await change());
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel
      title="Change password"
      description="For the account you are signed in with. Your authenticator app stays the same."
      className="max-w-[520px]"
    >
      <form onSubmit={submit} className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Read-only, and here so a password manager updates the right login. */}
        <div className="space-y-1.5">
          <Label htmlFor="pw-email">Account</Label>
          <Input id="pw-email" type="email" autoComplete="username" readOnly value={user?.email ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pw-current">Current password</Label>
          <Input
            id="pw-current"
            type="password"
            autoComplete="current-password"
            required
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pw-next">New password</Label>
          <Input
            id="pw-next"
            type="password"
            autoComplete="new-password"
            required
            aria-describedby="pw-hint"
            value={next}
            onChange={(e) => setNext(e.target.value)}
          />
          <p id="pw-hint" className="text-[12px] text-muted-foreground">
            At least {MIN_LENGTH} characters.
          </p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pw-again">New password again</Label>
          <Input
            id="pw-again"
            type="password"
            autoComplete="new-password"
            required
            value={again}
            onChange={(e) => setAgain(e.target.value)}
          />
        </div>

        <Button type="submit" disabled={busy}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Change password
        </Button>
        <p className="text-[12px] text-muted-foreground">
          Anyone else who uses this account will be signed out and will need the new password.
        </p>
      </form>
    </Panel>
  );
}
