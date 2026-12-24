import { Link } from "react-router-dom";
import { ArrowLeft, Archive, ShieldCheck } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

type RetiredRouteNoticeProps = {
  title: string;
  description: string;
  actionLabel?: string;
  actionTo?: string;
};

export default function RetiredRouteNotice({
  title,
  description,
  actionLabel = "Back to Today",
  actionTo = "/",
}: RetiredRouteNoticeProps) {
  return (
    <div className="pitch-page min-h-screen pb-24">
      <Navbar />
      <main className="container max-w-3xl py-10 sm:py-16">
        <span className="grid h-12 w-12 place-items-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
          <Archive className="h-5 w-5" />
        </span>
        <p className="mt-6 pitch-kicker">Legacy route / retired surface</p>
        <h1 className="pitch-display mt-2 text-4xl font-extrabold sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-white/10 bg-white/[.025] p-4 text-xs leading-5 text-muted-foreground">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <span>Legacy financial and wager records are not deleted by this route change. They remain subject to separate reconciliation, retention and access review.</span>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to={actionTo} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground">
            {actionLabel}
          </Link>
          {actionTo !== "/" && <Link to="/" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 px-4 text-sm font-semibold text-foreground/75 hover:bg-white/5">
            <ArrowLeft className="h-4 w-4" /> Today
          </Link>}
        </div>
      </main>
      <Footer />
    </div>
  );
}
