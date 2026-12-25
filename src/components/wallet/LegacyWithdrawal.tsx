import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, CheckCircle2, Lock, Phone, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

type LegacyWalletBalance = {
  id: string;
  balance: number;
  currency: string;
  locked_balance?: number | null;
  daily_withdrawal_total?: number | null;
};

export default function LegacyWithdrawal({
  wallet,
  onComplete,
}: {
  wallet: LegacyWalletBalance;
  onComplete: () => void;
}) {
  const { user, profile } = useAuth();
  const [amount, setAmount] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [processing, setProcessing] = useState(false);
  const phoneNumber = profile?.phone_number ?? null;
  const phoneVerified = profile?.phone_verified === true;
  const dailyCap = 50_000;
  const dailyUsed = Number(wallet.daily_withdrawal_total ?? 0);
  const dailyRemaining = Math.max(0, dailyCap - dailyUsed);
  const withdrawableBalance = Math.max(0, Number(wallet.balance));
  const maximum = Math.min(withdrawableBalance, dailyRemaining);
  const value = Number(amount);
  const validAmount = Number.isFinite(value) && value >= 100 && value <= maximum;

  const requestWithdrawal = async () => {
    if (!user || !phoneNumber || !phoneVerified || !validAmount || !confirmed || processing) return;
    setProcessing(true);
    try {
      const { data, error } = await supabase.functions.invoke("pesapal-withdraw", {
        body: { amount: value },
      });
      if (error) throw error;

      if (data?.status === "under_review") {
        toast.success("Withdrawal submitted for review", {
          description: "The request is held for the legacy balance payout process.",
        });
      } else if (data?.status === "paid") {
        toast.success("Withdrawal processed", {
          description: "The payout service confirmed the request.",
        });
      } else {
        toast.success("Withdrawal request received", {
          description: "Check the legacy ledger below for its updated state.",
        });
      }
      setAmount("");
      setConfirmed(false);
      onComplete();
    } catch (error) {
      console.error("[LegacyWithdrawal] Withdrawal request failed", error);
      toast.error("Withdrawal could not be requested", {
        description: error instanceof Error ? error.message : "Please try again or contact support.",
      });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[.025] p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <div>
          <p className="pitch-kicker">Legacy balance closure</p>
          <h2 className="mt-1 text-lg font-bold">Withdraw an existing balance</h2>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">This page exists only to resolve funds already held in the legacy wallet. It cannot accept deposits, place wagers or open a new game.</p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-primary/15 bg-primary/[.04] p-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Available balance</p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums">KES {withdrawableBalance.toLocaleString("en-KE")}</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[.02] p-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">On hold</p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums">KES {Number(wallet.locked_balance ?? 0).toLocaleString("en-KE")}</p>
          <p className="mt-1 text-[10px] text-muted-foreground">Pending withdrawal or reconciliation</p>
        </div>
      </div>

      {maximum < 100 ? (
        <div className="mt-5 flex items-start gap-2 rounded-xl border border-white/10 bg-white/[.02] p-4 text-xs leading-5 text-muted-foreground">
          <Lock className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{wallet.balance < 100 ? "There is no unlocked balance above the minimum request." : "The daily payout limit has been reached. Any remaining balance stays recorded in the legacy ledger."}</span>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <div>
            <label htmlFor="legacy-withdraw-phone" className="mb-1 block text-xs font-medium text-muted-foreground">Verified payout number</label>
            {phoneNumber && phoneVerified ? (
              <div id="legacy-withdraw-phone" className="flex min-h-11 items-center gap-2 rounded-lg border border-white/10 bg-black/10 px-3 text-sm">
                <Phone className="h-4 w-4 text-primary" />
                <span>{phoneNumber.slice(0, 3)}***{phoneNumber.slice(-3)}</span>
                <span className="ml-auto inline-flex items-center gap-1 text-[10px] font-semibold text-primary"><CheckCircle2 className="h-3 w-3" />Verified</span>
              </div>
            ) : (
              <div className="flex items-start gap-2 rounded-lg border border-amber-400/20 bg-amber-400/[.04] p-3 text-xs text-amber-100/80">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>Add and verify a Kenyan payout number in <Link to={user ? `/profile/${user.id}` : "/auth"} className="font-semibold underline">profile settings</Link> before requesting a withdrawal.</span>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="legacy-withdraw-amount" className="mb-1 block text-xs font-medium text-muted-foreground">Amount to withdraw (KES)</label>
            <Input id="legacy-withdraw-amount" type="number" inputMode="numeric" min={100} max={maximum} step={1} value={amount} onChange={(event) => setAmount(event.target.value)} placeholder={`Up to ${maximum.toLocaleString("en-KE")}`} className="h-11" />
            <p className="mt-1 text-[10px] text-muted-foreground">Minimum KES 100 · Available today: KES {dailyRemaining.toLocaleString("en-KE")}</p>
          </div>

          <label className="flex items-start gap-2 text-xs leading-5 text-muted-foreground">
            <input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} className="mt-1 h-4 w-4 accent-primary" />
            I confirm that I am requesting this withdrawal of KES {Number.isFinite(value) && value > 0 ? value.toLocaleString("en-KE") : "—"} to my verified payout number.
          </label>
          <Button type="button" className="w-full" onClick={requestWithdrawal} disabled={!user || !phoneVerified || !validAmount || !confirmed || processing}>
            {processing ? "Submitting request…" : "Request legacy withdrawal"}
          </Button>
        </div>
      )}
    </section>
  );
}
