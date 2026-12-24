import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/SEOHead";
import { BrainCircuit, CheckCircle2, Database, Eye, FileText, ShieldCheck } from "lucide-react";

const sections = [
  {
    icon: BrainCircuit,
    title: "Prediction intelligence",
    body: [
      "Super Logik is an advisory model. It publishes versioned probability estimates for eligible fixtures when the server-side process has enough canonical match history.",
      "A probability is not a guaranteed outcome, a bookmaker quote or a promise of advantage. Review the model version, publication time, available method, sample size and calibration limitations.",
      "Only published model records and connected football data are shown. Missing sources or model output are displayed as unavailable, not replaced with invented numbers.",
    ],
  },
  {
    icon: FileText,
    title: "Saved drafts",
    body: [
      "My Slips stores prediction selections for later review, copying or sharing. A saved draft is not a placed wager, does not reserve funds and cannot be submitted through Betwise.",
      "Drafts are stored locally in the browser at present. Clearing browser data or changing devices may remove access to a local draft.",
    ],
  },
  {
    icon: CheckCircle2,
    title: "External wager records",
    body: [
      "You may optionally record a ticket only after you have placed it yourself with an external bookmaker. The bookmaker, actual stake, ticket odds, placement time and optional reference are entered by you.",
      "The result is self-reported. Betwise does not connect to the bookmaker to verify the ticket, and these records are never included in Super Logik accuracy, Brier score or log-loss metrics.",
    ],
  },
  {
    icon: Database,
    title: "Performance and data",
    body: [
      "Model performance is calculated from published predictions and independently verified match outcomes. A zero or missing sample is shown as unavailable rather than treated as a perfect result.",
      "Raw evidence snapshots and privileged provider data remain restricted to server-side operations. Public match views expose only the fields permitted by the underlying source and access policy.",
    ],
  },
  {
    icon: ShieldCheck,
    title: "Account and legacy records",
    body: [
      "Profile and subscription settings are available from the account menu. Private external ticket records are scoped to the signed-in account.",
      "Betwise no longer starts internal wagers, Pop It rounds or new wallet deposits. Previously created financial, wager and payment records are retained for reconciliation, audit and retention obligations. Pending payment callbacks/status checks and withdrawals needed for existing balances remain available through the legacy operational path.",
      "The Legacy Balance Closure page is a restricted exit path for reviewing existing wallet and ledger records and requesting withdrawal of funds already held. It cannot accept a deposit or initiate a wager.",
    ],
  },
];

export default function Rules() {
  return (
    <div className="pitch-page min-h-screen pb-24">
      <SEOHead
        title="Product Rules & Data — Betwise"
        description="How Betwise prediction drafts, Super Logik model output, external ticket records and historical data are handled."
        path="/rules"
      />
      <Navbar />
      <main className="container max-w-4xl py-6 sm:py-9">
        <header className="mb-8 border-b border-white/10 pb-6">
          <p className="pitch-kicker">Betwise / Trust and transparency</p>
          <h1 className="pitch-display mt-2 text-4xl font-extrabold sm:text-5xl">Product rules</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">What the app shows, what a saved draft means and how model performance and historical records are separated.</p>
        </header>
        <div className="space-y-7">
          {sections.map(({ icon: Icon, title, body }) => (
            <section key={title} className="border-b border-white/10 pb-6 last:border-0">
              <div className="mb-3 flex items-center gap-2">
                <Icon className="h-5 w-5 text-primary" />
                <h2 className="font-display text-xl font-bold">{title}</h2>
              </div>
              <div className="space-y-3 text-sm leading-6 text-muted-foreground">
                {body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
            </section>
          ))}
        </div>
        <p className="mt-6 flex items-start gap-2 rounded-xl border border-white/10 bg-white/[.025] p-4 text-xs leading-5 text-muted-foreground">
          <Eye className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          Data availability, source coverage and model calibration can change over time. Always review the current record rather than relying on a copied or previously saved draft.
        </p>
      </main>
      <Footer />
    </div>
  );
}
