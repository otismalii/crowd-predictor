import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, UserRound, CreditCard, ClipboardList, ChartNoAxesCombined, LogOut, ShieldCheck, Wallet, Users } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/SEOHead";

export default function AccountProfile() {
  const { id } = useParams<{ id: string }>();
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const own = Boolean(user && id === user.id);
  const publicProfile = useQuery({
    queryKey: ["public-profile", id],
    enabled: Boolean(id && !own),
    queryFn: async () => {
      const { data, error } = await supabase.from("public_profiles")
        .select("id,username,avatar_url,bio,followers_count,created_at")
        .eq("id", id).single();
      if (error) throw error;
      return data;
    },
  });
  const person = own ? profile : publicProfile.data;
  const handleSignOut = async () => { await signOut(); navigate("/"); };

  if (!id) return <div className="pitch-page min-h-screen pb-24"><Navbar /><main className="container max-w-3xl py-16 text-center text-muted-foreground">Profile not found.</main><Footer /></div>;
  if (!own && publicProfile.isLoading) return <div className="pitch-page min-h-screen pb-24"><Navbar /><main className="container max-w-3xl py-16 text-center text-muted-foreground">Loading profile…</main><Footer /></div>;
  if (!own && (publicProfile.error || !person)) return <div className="pitch-page min-h-screen pb-24"><Navbar /><main className="container max-w-3xl py-16 text-center text-muted-foreground">This public profile is unavailable.</main><Footer /></div>;

  return <div className="pitch-page min-h-screen pb-24"><SEOHead title={(person?.username || "Member") + " — Betwise"} description="Betwise member profile and account shortcuts." /><Navbar /><main className="container max-w-3xl py-6 sm:py-9">
    <Link to="/" className="inline-flex items-center gap-2 text-xs text-white/50 hover:text-white"><ArrowLeft className="h-4 w-4" />Today</Link>
    <section className="mt-7 rounded-3xl border border-white/10 bg-white/[.025] p-6 sm:p-8">
      <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
        <Avatar className="h-20 w-20 border border-white/10"><AvatarImage src={person?.avatar_url || undefined} /><AvatarFallback className="bg-primary/10 text-2xl text-primary">{(person?.username || "U").slice(0,1).toUpperCase()}</AvatarFallback></Avatar>
        <div className="min-w-0 flex-1"><p className="text-[10px] font-bold uppercase tracking-[.2em] text-primary">{own ? "Your account" : "Betwise member"}</p><h1 className="mt-1 truncate text-3xl font-black">{person?.username || "Member"}</h1><p className="mt-2 max-w-xl text-sm leading-6 text-white/55">{person?.bio || (own ? "Manage your Betwise identity, saved predictions and subscription." : "No public bio provided.")}</p></div>
        {own && <Button variant="outline" onClick={handleSignOut} className="border-white/10"><LogOut className="mr-2 h-4 w-4" />Sign out</Button>}
      </div>
      {!own && <p className="mt-5 text-xs text-white/40">{person?.followers_count ?? 0} followers</p>}
    </section>
    {own ? <section className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <Link to="/my-slips" className="rounded-2xl border border-white/10 bg-white/[.025] p-5 transition hover:border-primary/30"><ClipboardList className="h-5 w-5 text-primary" /><h2 className="mt-3 font-bold">My Slips</h2><p className="mt-1 text-xs text-white/45">Review saved prediction selections</p></Link>
      <Link to="/performance" className="rounded-2xl border border-white/10 bg-white/[.025] p-5 transition hover:border-primary/30"><ChartNoAxesCombined className="h-5 w-5 text-primary" /><h2 className="mt-3 font-bold">Performance</h2><p className="mt-1 text-xs text-white/45">Verified Super Logik scoring</p></Link>
      <Link to="/subscription" className="rounded-2xl border border-white/10 bg-white/[.025] p-5 transition hover:border-primary/30"><CreditCard className="h-5 w-5 text-primary" /><h2 className="mt-3 font-bold">Subscription</h2><p className="mt-1 text-xs text-white/45">Plan and entitlement status</p></Link>
      <Link to="/my-matches" className="rounded-2xl border border-white/10 bg-white/[.025] p-5 transition hover:border-primary/30"><Users className="h-5 w-5 text-primary" /><h2 className="mt-3 font-bold">My Clubs</h2><p className="mt-1 text-xs text-white/45">Followed clubs and their fixtures</p></Link>
      <Link to="/wallet" className="rounded-2xl border border-white/10 bg-white/[.025] p-5 transition hover:border-primary/30"><Wallet className="h-5 w-5 text-primary" /><h2 className="mt-3 font-bold">Legacy balance</h2><p className="mt-1 text-xs text-white/45">Review ledger and withdraw existing funds</p></Link>
    </section> : <section className="mt-5 rounded-2xl border border-white/10 bg-white/[.025] p-5"><UserRound className="h-5 w-5 text-primary" /><h2 className="mt-3 font-bold">Public profile</h2><p className="mt-1 text-sm text-white/50">Only information deliberately published by this member is shown.</p></section>}
    {own && <p className="mt-6 flex items-center gap-2 text-[11px] text-white/35"><ShieldCheck className="h-4 w-4" />Private account and billing details are not exposed on public profiles.</p>}
  </main><Footer /></div>;
}
