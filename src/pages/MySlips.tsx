import { Link } from "react-router-dom";
import { ClipboardList, Trash2, ArrowLeft, Info } from "lucide-react";
import { useBetSlip } from "@/contexts/BetSlipContext";
import { Button } from "@/components/ui/button";

export default function MySlips() {
  const { selections, removeSelection, clear } = useBetSlip();
  return <main className="min-h-screen bg-[#080d0a] px-4 py-8 pb-24 text-white sm:px-6">
    <div className="mx-auto max-w-3xl">
      <Link to="/" className="inline-flex items-center gap-2 text-xs text-white/50 hover:text-white"><ArrowLeft className="h-4 w-4" /> Today</Link>
      <p className="mt-7 text-[10px] font-bold uppercase tracking-[.2em] text-primary">Your workspace</p>
      <h1 className="mt-1 text-4xl font-black">My slips</h1>
      <p className="mt-2 text-sm text-white/50">Saved selections are drafts for review. They are not placed wagers.</p>
      <div className="mt-6 flex items-start gap-3 rounded-xl border border-primary/15 bg-primary/[.05] p-4 text-xs leading-5 text-white/60"><Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />External execution and user-confirmed wager tracking are being separated from the legacy internal betting flow. No wager is submitted from this page.</div>
      <div className="mt-6 flex items-center justify-between"><span className="text-xs font-semibold text-white/50">{selections.length} saved selection{selections.length === 1 ? "" : "s"}</span>{selections.length > 0 && <Button variant="ghost" size="sm" onClick={clear} className="text-white/50 hover:text-red-300"><Trash2 className="mr-2 h-4 w-4" /> Clear drafts</Button>}</div>
      <div className="mt-3 space-y-2">
        {selections.length ? selections.map((item) => <article key={item.matchId + item.market + item.selection} className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[.03] p-4"><div className="min-w-0"><p className="truncate text-sm font-bold">{item.matchLabel}</p><p className="mt-1 text-xs text-white/50">{item.marketLabel} · {item.selectionLabel}</p><p className="mt-1 text-[10px] text-white/35">{new Date(item.kickoffAt).toLocaleString()}</p></div><div className="flex shrink-0 items-center gap-3"><span className="font-mono text-sm font-bold">{item.odds.toFixed(2)}</span><button aria-label="Remove selection" onClick={() => removeSelection(item.matchId,item.market,item.selection,item.line)} className="rounded-lg p-2 text-white/35 hover:bg-white/5 hover:text-red-300"><Trash2 className="h-4 w-4" /></button></div></article>) : <div className="rounded-2xl border border-dashed border-white/10 py-14 text-center"><ClipboardList className="mx-auto h-8 w-8 text-white/25" /><p className="mt-3 text-sm font-semibold">No saved selections</p><p className="mt-1 text-xs text-white/40">Explore matches and save selections for later review.</p><Link to="/" className="mt-4 inline-flex text-xs font-bold text-primary">Browse fixtures</Link></div>}
      </div>
    </div>
  </main>;
}
