import { Link } from "react-router-dom";
import { ClipboardList, Trash2, Info, Copy, Share2, ArrowUpRight, ShieldCheck } from "lucide-react";
import { usePredictionSlip } from "@/contexts/PredictionSlipContext";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/SEOHead";
import ExternalWagerDesk from "@/components/super-logik/ExternalWagerDesk";

export default function MySlips() {
  const { selections, removeSelection, clear } = usePredictionSlip();
  const slipText = selections.map((item, index) =>
    (index + 1) + ". " + item.matchLabel + " — " + item.marketLabel + ": " + item.selectionLabel
      + " (" + (item.priceSource === "model_fair_price" ? "model-implied reference " : "legacy saved reference ") + item.modelImpliedReference.toFixed(2) + ")",
  ).join("\n");

  const copySlip = async () => {
    if (!slipText) return;
    try {
      await navigator.clipboard.writeText("Betwise prediction draft\n" + slipText);
      toast.success("Draft copied");
    } catch {
      toast.error("Clipboard access unavailable");
    }
  };

  const shareSlip = async () => {
    if (!slipText) return;
    const text = "Betwise prediction draft\n" + slipText;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Betwise prediction draft", text });
      } catch (error) {
        if ((error as Error).name !== "AbortError") toast.error("Sharing failed");
      }
    } else {
      await copySlip();
    }
  };

  return (
    <div className="pitch-page min-h-screen pb-24">
      <SEOHead title="My Slips — Betwise" description="Review, copy and share saved football prediction drafts." />
      <Navbar />
      <main className="container max-w-4xl py-6 sm:py-9">
        <header className="mb-6 border-b border-white/10 pb-5">
          <p className="pitch-kicker">Your workspace / Drafts</p>
          <h1 className="pitch-display mt-2 text-4xl font-extrabold sm:text-5xl">My Slips</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Saved selections are drafts for review. They are not placed wagers, do not reserve funds and cannot be submitted through Betwise.</p>
        </header>

        <div className="mb-6 grid gap-3 sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-xl border border-primary/15 bg-primary/[.04] p-4 text-xs leading-5 text-muted-foreground">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <span>Prediction drafts are stored locally in this browser. Copy or share them to use elsewhere; they do not sync between devices yet.</span>
          </div>
          <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[.025] p-4 text-xs leading-5 text-muted-foreground">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <span>External wager records are separate account records. They are saved only after you confirm that you placed a ticket with another bookmaker.</span>
          </div>
        </div>

        <section aria-label="Saved prediction drafts">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="pitch-section-title">Saved drafts</h2>
              <p className="mt-1 text-xs text-muted-foreground">{selections.length} selection{selections.length === 1 ? "" : "s"} saved in this browser</p>
            </div>
            {selections.length > 0 && <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={copySlip}><Copy className="mr-2 h-4 w-4" />Copy</Button>
              <Button variant="outline" size="sm" onClick={shareSlip}><Share2 className="mr-2 h-4 w-4" />Share</Button>
              <Button variant="ghost" size="sm" onClick={clear} className="text-muted-foreground hover:text-destructive"><Trash2 className="mr-2 h-4 w-4" />Clear</Button>
            </div>}
          </div>

          <div className="mt-4 space-y-2">
            {selections.length ? selections.map((item) => (
              <article key={item.matchId + item.market + item.selection + (item.line ?? "")} className="flex items-center justify-between gap-4 border-b border-white/10 py-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{item.matchLabel}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{item.marketLabel} · {item.selectionLabel}</p>
                  <p className="mt-1 text-[10px] text-muted-foreground/70">{new Date(item.kickoffAt).toLocaleString()}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-right font-mono text-sm font-bold tabular-nums">
                    {item.modelImpliedReference.toFixed(2)}
                    <span className="block text-[9px] font-normal text-muted-foreground">{item.priceSource === "model_fair_price" ? "model-implied" : "legacy reference"}</span>
                  </span>
                  <button
                    aria-label="Remove draft selection"
                    onClick={() => removeSelection(item.matchId, item.market, item.selection, item.line)}
                    className="rounded-lg p-2 text-muted-foreground hover:bg-white/5 hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            )) : (
              <div className="pitch-empty">
                <ClipboardList className="mx-auto h-8 w-8 text-muted-foreground/50" />
                <p className="mt-3 text-sm font-semibold">No saved drafts yet</p>
                <p className="mt-1 text-xs text-muted-foreground">Explore a fixture, review its published model output and save a selection to return to later.</p>
                <Link to="/sports" className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-primary">Explore matches <ArrowUpRight className="h-3 w-3" /></Link>
              </div>
            )}
          </div>
        </section>

        <ExternalWagerDesk />
      </main>
      <Footer />
    </div>
  );
}

