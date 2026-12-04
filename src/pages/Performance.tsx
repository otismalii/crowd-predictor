import { Link } from "react-router-dom";
import { ArrowLeft, ChartNoAxesCombined, ShieldCheck } from "lucide-react";

export default function Performance() {
  return <main className="min-h-screen bg-[#080d0a] px-4 py-8 pb-24 text-white sm:px-6"><div className="mx-auto max-w-4xl">
    <Link to="/" className="inline-flex items-center gap-2 text-xs text-white/50 hover:text-white"><ArrowLeft className="h-4 w-4" /> Today</Link>
    <div className="mt-8 flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary"><ChartNoAxesCombined className="h-5 w-5" /></span><div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-primary">Super Logik</p><h1 className="text-3xl font-black">Performance</h1></div></div>
    <section className="mt-7 rounded-2xl border border-white/10 bg-white/[.025] p-6 sm:p-8"><ShieldCheck className="h-6 w-6 text-primary" /><h2 className="mt-4 text-xl font-bold">Verified performance only</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-white/55">This dashboard will report resolved prediction accuracy, Brier score, log loss and calibration from immutable Super Logik prediction and outcome records. Those canonical records have not yet been verified in the current database audit, so no performance figures are shown here.</p><p className="mt-4 text-xs text-white/35">No demo metrics, fabricated win rates or estimated ROI.</p></section>
  </div></main>;
}
