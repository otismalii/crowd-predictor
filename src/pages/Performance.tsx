import { ChartNoAxesCombined, ShieldCheck } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/SEOHead";

export default function Performance() {
  return (
    <div className="pitch-page min-h-screen pb-24">
      <SEOHead title="Performance — Betwise" description="Transparent Super Logik prediction scoring and calibration metrics." />
      <Navbar />
      <main className="container max-w-5xl py-6 sm:py-9">
        <header className="mb-6 border-b border-white/10 pb-5">
          <p className="pitch-kicker">Super Logik / Quality report</p>
          <div className="mt-2 flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary"><ChartNoAxesCombined className="h-5 w-5" /></span>
            <h1 className="pitch-display text-4xl font-extrabold sm:text-5xl">Performance</h1>
          </div>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Model performance will be reported only from saved pre-match forecasts and verified results.</p>
        </header>

        <section aria-label="Prediction scoring availability" className="rounded-2xl border border-border bg-card/50 p-6 sm:p-8">
          <ShieldCheck className="h-7 w-7 text-primary" />
          <h2 className="mt-4 text-xl font-bold">Verified performance data is not available yet</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            This environment does not have a connected prediction-scoring service. No sample scores, accuracy figures or calibration metrics are substituted.
          </p>
        </section>

        <section className="mt-5 rounded-2xl border border-border bg-card/50 p-6">
          <h2 className="text-lg font-bold">How performance is measured</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Forecasts must be stored before kick-off and evaluated against verified match outcomes. Accuracy, Brier score and log loss will appear only when those records can be independently reproduced.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}