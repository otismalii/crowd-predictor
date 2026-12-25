import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowLeft, CreditCard, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/SEOHead";
import { Button } from "@/components/ui/button";

type Plan = { id: string; plan_key: string; display_name: string; description: string | null; amount: number | null; currency: string; billing_interval: string; features: Record<string, unknown> };
type Subscription = { id: string; status: string; starts_at: string; current_period_end: string | null; cancel_at_period_end: boolean; plan: Plan };

export default function SubscriptionPage() {
  const { user } = useAuth();
  const plans = useQuery({
    queryKey: ["subscription-plans"],
    queryFn: async () => {
      const { data, error } = await supabase.from("subscription_plans").select("*").eq("is_public", true).eq("is_active", true).order("amount", { ascending: true });
      if (error) throw error;
      return (data || []);
    },
    staleTime: 300_000,
  });
  const current = useQuery({
    queryKey: ["my-subscription", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase.from("user_subscriptions")
        .select("id,status,starts_at,current_period_end,cancel_at_period_end,plan:subscription_plans(*)")
        .eq("user_id", user!.id).order("created_at", { ascending: false }).limit(1);
      if (error) throw error;
      return ((data || [])[0] || null) as Subscription | null;
    },
  });

  return <div className="pitch-page min-h-screen pb-24"><SEOHead title="Subscription — Betwise" description="Review your Betwise subscription plan and account entitlement." /><Navbar /><main className="container max-w-4xl py-6 sm:py-9">
    <Link to="/" className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />Today</Link>
    <div className="mt-8 flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary"><CreditCard className="h-5 w-5" /></span><div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-primary">Account</p><h1 className="text-3xl font-black">Subscription</h1></div></div>
    {!user ? <section className="mt-7 rounded-2xl border border-border p-6"><h2 className="text-lg font-bold">Sign in to manage your plan</h2><Button asChild className="mt-4"><Link to="/auth">Sign in</Link></Button></section> :
      <section className="mt-7 rounded-2xl border border-border bg-card/50 p-6">
        <div className="flex items-start gap-3"><ShieldCheck className="mt-0.5 h-5 w-5 text-primary" /><div><h2 className="font-bold">Current subscription</h2>
          {current.isLoading ? <p className="mt-2 text-sm text-muted-foreground">Loading account entitlement…</p> : current.error ? <p className="mt-2 text-sm text-destructive">Subscription status could not be loaded.</p> : current.data ? <><p className="mt-2 text-sm">{current.data.plan?.display_name || "Plan"} · <span className="font-semibold capitalize">{current.data.status.replace(/_/g, " ")}</span></p><p className="mt-1 text-xs text-muted-foreground">{current.data.current_period_end ? "Current period ends " + new Date(current.data.current_period_end).toLocaleDateString() : "No period end recorded"}{current.data.cancel_at_period_end ? " · Cancellation scheduled" : ""}</p></> : <p className="mt-2 text-sm text-muted-foreground">You're on the default Free tier. No paid subscription is active.</p>}
        </div></div>
      </section>}
    <section className="mt-7"><h2 className="text-xl font-bold">Available plans</h2>
      {plans.isLoading ? <div className="mt-3 h-24 animate-pulse rounded-xl bg-muted" /> : plans.error ? <p className="mt-3 text-sm text-destructive">Plans could not be loaded.</p> : plans.data?.length ? <div className="mt-3 grid gap-3 sm:grid-cols-2">{plans.data.map((plan) => <article key={plan.id} className="rounded-2xl border border-border bg-card/50 p-5"><h3 className="text-lg font-bold">{plan.display_name}</h3><p className="mt-1 text-sm text-muted-foreground">{plan.description || "Plan details are being finalised."}</p><p className="mt-4 font-mono text-2xl font-black">{plan.amount == null ? "Price pending" : plan.amount === 0 ? "Free" : plan.currency + " " + plan.amount}<span className="ml-1 text-xs font-normal text-muted-foreground">{plan.billing_interval !== "none" ? "/" + plan.billing_interval : ""}</span></p><Button disabled className="mt-4 w-full" variant="outline">Checkout not enabled</Button></article>)}</div> : <div className="mt-3 rounded-2xl border border-dashed border-border p-6"><p className="text-sm font-semibold">Plans are not published yet.</p><p className="mt-1 text-xs text-muted-foreground">The subscription catalogue is connected. Pricing, included features and verified payment activation must be configured before checkout is enabled.</p></div>}
    </section>
    <p className="mt-7 text-xs leading-5 text-muted-foreground">Subscription access is server-authoritative. This screen is read-only: it cannot charge your account or grant paid entitlements. Legacy betting wallet funds are not used for subscription purchases.</p>
  </main><Footer /></div>;
}
