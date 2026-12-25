import { useRef, useState, type ChangeEvent } from "react";
import { Link } from "react-router-dom";
import { ClipboardList, Trash2, Info, Copy, Share2, ArrowUpRight, Download, Upload, ShieldCheck } from "lucide-react";
import {
  usePredictionSlip,
  mergePredictionSelections,
  parsePredictionDraftBackup,
  serializePredictionDraftBackup,
} from "@/contexts/PredictionSlipContext";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/SEOHead";

export default function MySlips() {
  const { selections, removeSelection, replaceSelections, clear } = usePredictionSlip();
  const backupInput = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);
  const slipText = selections.map((item, index) =>
    (index + 1) + ". " + item.matchLabel + " — " + item.marketLabel + ": " + item.selectionLabel
      + " (model-implied reference " + item.modelImpliedReference.toFixed(2) + ")",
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

  const exportBackup = () => {
    if (!selections.length) return;
    try {
      const raw = serializePredictionDraftBackup(selections);
      const file = new Blob([raw], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(file);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "betwise-prediction-drafts-" + new Date().toISOString().slice(0, 10) + ".json";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success("Draft backup downloaded");
    } catch {
      toast.error("Could not create a draft backup");
    }
  };

  const importBackup = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setImporting(true);
    try {
      if (file.size > 1_000_000) throw new Error("Backup files must be smaller than 1 MB.");
      const imported = parsePredictionDraftBackup(await file.text());
      const merged = mergePredictionSelections(selections, imported);
      const added = Math.max(0, merged.length - selections.length);
      replaceSelections(merged);
      toast.success("Draft backup restored", {
        description: added + " new selection(s) added. Existing local drafts were kept.",
      });
    } catch (error) {
      toast.error("Could not restore this backup", {
        description: error instanceof Error ? error.message : "Choose a valid Betwise backup.",
      });
    } finally {
      setImporting(false);
      event.target.value = "";
    }
  };

  const clearDrafts = () => {
    if (window.confirm("Clear all prediction drafts from this browser? This does not change any server or financial records.")) {
      clear();
      toast.success("Saved drafts cleared");
    }
  };

  return (
    <div className="pitch-page min-h-screen pb-24">
      <SEOHead title="My Slips — Betwise" description="Review, back up, restore, copy and share saved football prediction drafts." />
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
            <span>Drafts are saved in this browser. Export a JSON backup before changing devices or clearing browser storage; import it later on another device. There is no automatic cloud sync.</span>
          </div>
          <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[.025] p-4 text-xs leading-5 text-muted-foreground">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <span>Backups contain prediction drafts only. They do not include external wager, payment, wallet or ledger data.</span>
          </div>
        </div>

        <section aria-label="Saved prediction drafts">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="pitch-section-title">Saved drafts</h2>
              <p className="mt-1 text-xs text-muted-foreground">{selections.length} selection{selections.length === 1 ? "" : "s"} saved in this browser</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                ref={backupInput}
                type="file"
                accept=".json,application/json"
                className="hidden"
                aria-label="Choose a Betwise prediction backup"
                onChange={importBackup}
              />
              <Button type="button" variant="outline" size="sm" onClick={() => backupInput.current?.click()} disabled={importing}>
                <Upload className="mr-2 h-4 w-4" />{importing ? "Restoring…" : "Import backup"}
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={exportBackup} disabled={!selections.length}>
                <Download className="mr-2 h-4 w-4" />Export JSON
              </Button>
              {selections.length > 0 && <>
                <Button type="button" variant="outline" size="sm" onClick={copySlip}><Copy className="mr-2 h-4 w-4" />Copy</Button>
                <Button type="button" variant="outline" size="sm" onClick={shareSlip}><Share2 className="mr-2 h-4 w-4" />Share</Button>
                <Button type="button" variant="ghost" size="sm" onClick={clearDrafts} className="text-muted-foreground hover:text-destructive"><Trash2 className="mr-2 h-4 w-4" />Clear</Button>
              </>}
            </div>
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
                    <span className="block text-[9px] font-normal text-muted-foreground">model-implied reference</span>
                  </span>
                  <button
                    type="button"
                    aria-label={"Remove " + item.selectionLabel + " draft for " + item.matchLabel}
                    onClick={() => removeSelection(item.matchId, item.market, item.selection, item.line)}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-white/5 hover:text-destructive focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            )) : (
              <div className="pitch-empty">
                <ClipboardList className="mx-auto h-8 w-8 text-muted-foreground/50" />
                <p className="mt-3 text-sm font-semibold">No saved drafts yet</p>
                <p className="mt-1 text-xs text-muted-foreground">Explore a fixture and save a selection when a supported published forecast is available.</p>
                <Link to="/sports" className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-primary">Explore matches <ArrowUpRight className="h-3 w-3" /></Link>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
