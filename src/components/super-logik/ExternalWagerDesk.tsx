import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { History, Plus, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { usePredictionSlip } from "@/contexts/PredictionSlipContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const localDateTimeValue = () => {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
};

export default function ExternalWagerDesk() {
  const { user } = useAuth();
  const { selections } = usePredictionSlip();
  const client = useQueryClient();
  const [open, setOpen] = useState(false);
  const [bookmaker, setBookmaker] = useState("");
  const [stake, setStake] = useState("");
  const [actualOdds, setActualOdds] = useState("");
  const [reference, setReference] = useState("");
  const [placedAt, setPlacedAt] = useState(localDateTimeValue);
  const [confirmed, setConfirmed] = useState(false);
  const [saving, setSaving] = useState(false);
  const query = useQuery({
    queryKey: ["external-wager-records", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase.from("external_wager_records")
        .select("id,bookmaker_name,stake,combined_odds,currency,placed_at,user_reported_result,external_reference")
        .eq("user_id", user!.id).order("placed_at", { ascending: false }).limit(50);
      if (error) throw error;
      return (data || []);
    },
  });
  const save = async () => {
    const amount = Number(stake);
    const placementDate = new Date(placedAt);
    if (!user || !selections.length || bookmaker.trim().length < 2 || !Number.isFinite(amount) || amount <= 0 || !Number.isFinite(Number(actualOdds)) || Number(actualOdds) <= 1 || !Number.isFinite(placementDate.getTime()) || !confirmed) return;
    setSaving(true);
    const { error } = await supabase.from("external_wager_records").insert({
      user_id: user.id,
      bookmaker_name: bookmaker.trim(),
      stake: amount,
      combined_odds: Number(actualOdds),
      currency: "KES",
      slip_snapshot: selections,
      placed_at: placementDate.toISOString(),
      external_reference: reference.trim() || null,
      user_reported_result: "open",
    });
    setSaving(false);
    if (error) { toast.error("Could not save external wager record", { description: error.message }); return; }
    toast.success("External wager record saved");
    setOpen(false); setConfirmed(false); setBookmaker(""); setStake(""); setActualOdds(""); setReference(""); setPlacedAt(localDateTimeValue());
    await client.invalidateQueries({ queryKey: ["external-wager-records", user.id] });
  };
  const updateResult = async (id: string, result: string) => {
    const { error } = await supabase.from("external_wager_records").update({ user_reported_result: result, reported_at: new Date().toISOString() }).eq("id", id);
    if (error) { toast.error("Could not update your report"); return; }
    await client.invalidateQueries({ queryKey: ["external-wager-records", user?.id] });
  };

  return <section id="external-wagers" className="mt-9 scroll-mt-24 rounded-2xl border border-white/10 bg-white/[.025] p-5 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2"><History className="h-5 w-5 text-primary" /><div><h2 className="font-bold">Externally placed wagers</h2><p className="text-xs text-white/45">Private, user-reported records. No bookmaker connection.</p></div></div>
      <Button size="sm" onClick={() => setOpen(true)} disabled={!user || !selections.length}><Plus className="mr-2 h-4 w-4" />Record placed slip</Button>
    </div>
    {!user && <p className="mt-3 text-xs text-white/40">Sign in to keep private wager records across devices.</p>}
    {user && query.isLoading && <p className="mt-4 text-xs text-white/40">Loading your records…</p>}
    {user && query.error && <p className="mt-4 text-xs text-red-300">Your external records could not be loaded.</p>}
    {user && query.data?.length === 0 && <p className="mt-4 text-xs text-white/40">No external wager records. Saving a prediction slip does not create one.</p>}
    {user && query.data?.length ? <div className="mt-4 space-y-2">{query.data.map((row) => <article key={row.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-black/20 p-3"><div><p className="text-sm font-semibold">{row.bookmaker_name} · KES {Number(row.stake).toLocaleString()}</p><p className="mt-1 text-[10px] text-white/40">{new Date(row.placed_at).toLocaleString()} · Ticket odds {Number(row.combined_odds).toFixed(2)}{row.external_reference ? " · Ref " + row.external_reference : ""}</p></div><select aria-label="Self-reported result" value={row.user_reported_result} onChange={(event) => updateResult(row.id,event.target.value)} className="rounded-lg border border-white/10 bg-[#101a14] px-2 py-2 text-xs text-white"><option value="open">Open</option><option value="won">Reported won</option><option value="lost">Reported lost</option><option value="void">Reported void</option></select></article>)}</div> : null}
    <p className="mt-4 flex items-start gap-2 text-[10px] leading-4 text-white/35"><ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />Results are self-reported and are not verified bookmaker transactions or Super Logik performance metrics.</p>
    {open && <div role="dialog" aria-modal="true" aria-labelledby="external-wager-title" className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4" onClick={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#101a14] p-5 shadow-2xl">
        <h3 id="external-wager-title" className="text-lg font-bold">Record an external wager</h3>
        <p className="mt-1 text-xs leading-5 text-white/45">Only record this after you have placed it yourself with an external bookmaker.</p>
        <div className="mt-4 space-y-3">
          <div><Label htmlFor="external-bookmaker">Bookmaker</Label><Input id="external-bookmaker" value={bookmaker} onChange={(event) => setBookmaker(event.target.value)} placeholder="Bookmaker name" className="mt-1" /></div>
          <div><Label htmlFor="external-stake">Stake (KES)</Label><Input id="external-stake" type="number" min="1" step="1" value={stake} onChange={(event) => setStake(event.target.value)} placeholder="Amount actually staked" className="mt-1" /></div>
          <div><Label htmlFor="external-odds">Actual combined odds</Label><Input id="external-odds" type="number" min="1.01" step="0.01" value={actualOdds} onChange={(event) => setActualOdds(event.target.value)} placeholder="Odds shown on the placed ticket" className="mt-1" /></div>
                    <div><Label htmlFor="external-placed-at">Date and time placed</Label><Input id="external-placed-at" type="datetime-local" value={placedAt} onChange={(event) => setPlacedAt(event.target.value)} className="mt-1" /></div>
          <div><Label htmlFor="external-reference">Optional bookmaker reference</Label><Input id="external-reference" value={reference} onChange={(event) => setReference(event.target.value)} placeholder="Ticket/reference ID" className="mt-1" /></div>
          <label className="flex items-start gap-2 text-xs leading-5 text-white/60"><input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} className="mt-1" />I confirm that this slip was placed externally and the stake entered is the amount actually placed.</label>
        </div>
        <div className="mt-5 flex justify-end gap-2"><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={save} disabled={saving || !confirmed || bookmaker.trim().length < 2 || Number(stake) <= 0 || Number(actualOdds) <= 1}>{saving ? "Saving…" : "Save record"}</Button></div>
      </div>
    </div>}
  </section>;
}
