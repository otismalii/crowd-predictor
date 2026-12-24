import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowLeft, History, RefreshCw, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import TransactionHistory from "@/components/wallet/TransactionHistory";
import ReconciliationBadge from "@/components/wallet/ReconciliationBadge";
import LegacyWithdrawal from "@/components/wallet/LegacyWithdrawal";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/SEOHead";
import type { LedgerEntry } from "@/lib/ledger";

type LegacyWallet = {
  id: string;
  balance: number;
  currency: string;
  locked_balance: number | null;
  daily_withdrawal_total: number | null;
};

export default function LegacyWalletClosure() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["legacy-wallet-closure", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const [walletResult, ledgerResult] = await Promise.all([
        supabase.from("wallets")
          .select("id,balance,currency,locked_balance,daily_withdrawal_total")
          .eq("user_id", user!.id)
          .maybeSingle(),
        supabase.from("ledger_entries")
          .select("*")
          .eq("user_id", user!.id)
          .order("created_at", { ascending: false })
          .limit(100),
      ]);
      if (walletResult.error) throw walletResult.error;
      if (ledgerResult.error) throw ledgerResult.error;
      return {
        wallet: walletResult.data as LegacyWallet | null,
        entries: (ledgerResult.data ?? []) as LedgerEntry[],
      };
    },
    staleTime: 15_000,
  });

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["legacy-wallet-closure", user?.id] });
  };

  return (
    <div className="pitch-page min-h-screen pb-24">
      <SEOHead
        title="Legacy balance closure — Betwise"
        description="Review historical wallet ledger entries and request withdrawal of an existing balance."
      />
      <Navbar />
      <main className="container max-w-4xl py-6 sm:py-9">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <p className="pitch-kicker">Account / Legacy operations</p>
            <h1 className="pitch-display mt-2 text-4xl font-extrabold sm:text-5xl">Balance closure</h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">A restricted exit path for historical wallet balances and ledger review. New deposits, internal wagers and casino activity are disabled.</p>
          </div>
          <Link to={user ? `/profile/${user.id}` : "/"} className="inline-flex min-h-10 items-center gap-2 text-xs font-semibold text-primary">
            <ArrowLeft className="h-4 w-4" /> Account
          </Link>
        </header>

        {!user ? (
          <div className="pitch-empty">
            <ShieldCheck className="mx-auto h-7 w-7 text-primary/60" />
            <p className="mt-3 text-sm font-semibold">Sign in to review legacy records</p>
            <Link to="/auth" className="mt-4 text-xs font-bold text-primary">Sign in</Link>
          </div>
        ) : query.isLoading ? (
          <div className="space-y-3"><div className="h-32 animate-pulse rounded-xl bg-white/5" /><div className="h-48 animate-pulse rounded-xl bg-white/5" /></div>
        ) : query.error ? (
          <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5 text-sm">
            <p className="font-semibold">Legacy wallet data is temporarily unavailable.</p>
            <p className="mt-1 text-xs text-muted-foreground">No balance is assumed when the ledger query fails.</p>
            <Button size="sm" variant="outline" className="mt-3" onClick={() => query.refetch()}>
              <RefreshCw className="mr-2 h-3.5 w-3.5" />Retry
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {query.data?.wallet ? (
              <LegacyWithdrawal wallet={query.data.wallet} onComplete={refresh} />
            ) : (
              <div className="rounded-2xl border border-white/10 bg-white/[.025] p-5">
                <h2 className="text-sm font-bold">No active legacy wallet</h2>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">There is no wallet balance record attached to this account. Any earlier transaction entries remain listed below when available.</p>
              </div>
            )}

            {query.data?.wallet && query.data.entries.length > 0 && (
              <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
                <span>Wallet / ledger reconciliation</span>
                <ReconciliationBadge
                  walletBalance={Number(query.data.wallet.balance)}
                  ledgerBalance={Number(query.data.entries[0].balance_after)}
                />
              </div>
            )}

            <section className="rounded-2xl border border-white/10 bg-white/[.02] p-4 sm:p-5">
              <div className="mb-4 flex items-center gap-2">
                <History className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-bold">Historical ledger</h2>
              </div>
              <TransactionHistory entries={query.data?.entries ?? []} />
            </section>

            <p className="flex items-start gap-2 rounded-xl border border-white/10 bg-white/[.02] p-4 text-[11px] leading-5 text-muted-foreground">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              Historical transactions are displayed for reconciliation only. Withdrawal requests may be held for review. This page does not create deposits, bets, casino rounds or new wager records.
            </p>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
