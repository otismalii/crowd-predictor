import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowLeft, CreditCard, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/SEOHead";
import { Button } from "@/components/ui/button";

const plans = [
  { key: "day", name: "Day pass", duration: "24 hours", priceKes: 49 },
  { key: "month", name: "30-day pass", duration: "30 days", priceKes: 199 },
] as const;

export default function SubscriptionPage() {
  const { user } = useAuth();
  const current = useQuery({
    queryKey: ["intelligence-subscription", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase.from("intelligence_subscriptions")
        .select("id,plan_key,price_kes,starts_at,expires_at")
        .eq("user_id", user!.id).order("expires_at", { ascending: false }).limit(1);
      if (error) throw error;
      return data?.[0] ?? null;
    },
  });
  const isActive = Boolean(current.data && new Date(current.data.expires_at).getTime() > Date.now());

  return <div className="pitch-page min-h-screen pb-24"><SEOHead title="Subscription — Betwise" description="Review your Betwise subscription plan and account entitlement." /><Navbar /><main className="container max-w-4xl py-6 sm:py-9">
    <Link to="/" className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />Today</Link>
    <div className="mt-8 flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary"><CreditCard className="h-5 w-5" /></span><div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-primary">Account</p><h1 className="text-3xl font-black">Subscription</h1></div></div>
    {!user ? <section className="mt-7 rounded-2xl border border-border p-6"><h2 className="text-lg font-bold">Sign in to manage your plan</h2><Button asChild className="mt-4"><Link to="/auth">Sign in</Link></Button></section> :
      <section className="mt-7 rounded-2xl border border-border bg-card/50 p-6">
        <div className="flex items-start gap-3"><ShieldCheck className="mt-0.5 h-5 w-5 text-primary" /><div><h2 className="font-bold">Current subscription</h2>
          {current.isLoading ? <p className="mt-2 text-sm text-muted-foreground">Loading account entitlement…</p> : current.error ? <p className="mt-2 text-sm text-destructive">Subscription status could not be loaded.</p> : isActive && current.data ? <><p className="mt-2 text-sm">Intelligence Pro · <span className="font-semibold capitalize">{current.data.plan_key.replace(/[_-]/g, " ")}</span> access active</p><p className="mt-1 text-xs text-muted-foreground">Access ends {new Date(current.data.expires_at).toLocaleDateString()} · KES {current.data.price_kes}</p></> : current.data ? <p className="mt-2 text-sm text-muted-foreground">Your last Intelligence Pro pass expired {new Date(current.data.expires_at).toLocaleDateString()}.</p> : <p className="mt-2 text-sm text-muted-foreground">No active Intelligence Pro pass is recorded.</p>}
        </div></div>
      </section>}
    <section className="mt-7"><h2 className="text-xl font-bold">Intelligence Pro access</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">{plans.map((plan) => <article key={plan.key} className="rounded-2xl border border-border bg-card/50 p-5"><h3 className="text-lg font-bold">{plan.name}</h3><p className="mt-1 text-sm text-muted-foreground">{plan.duration} of Intelligence Pro access.</p><p className="mt-4 font-mono text-2xl font-black">KES {plan.priceKes}</p><Button disabled className="mt-4 w-full" variant="outline">Activation unavailable</Button></article>)}</div>
      <p className="mt-3 text-xs leading-5 text-muted-foreground">Self-service activation is not connected here. This screen cannot charge your account or grant access.</p>
    </section>
    <p className="mt-7 text-xs leading-5 text-muted-foreground">Subscription status is read from your own account record. It is not linked to any betting wallet.</p>
  </main><Footer /></div>;
}
