import { ArrowUpRight, BrainCircuit } from "lucide-react";
import { Link } from "react-router-dom";
import type { Fixture } from "@/types/sportsbook";

export default function SuperLogikPredictions({ fixtures }: { fixtures: Fixture[] }) {
  return (
    <section className="mt-9">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="pitch-kicker">Super Logik / Model output</p>
          <h2 className="pitch-section-title mt-1">Published predictions</h2>
          <p className="mt-1 text-xs text-muted-foreground">Only persisted, timestamped model forecasts are shown here.</p>
        </div>
        <Link to="/performance" className="shrink-0 text-xs font-bold text-primary">View performance <ArrowUpRight className="ml-1 inline h-3 w-3" /></Link>
      </div>

      <div className="pitch-empty" role="status">
        <BrainCircuit className="mx-auto h-6 w-6 text-muted-foreground/50" />
        {fixtures.length === 0 ? (
          <>
            <p className="mt-2 text-sm font-semibold">No fixtures in this filter</p>
            <p className="mt-1 text-xs text-muted-foreground">Change the match window to inspect published model output.</p>
          </>
        ) : (
          <>
            <p className="mt-2 text-sm font-semibold">Published model records are not connected in this environment</p>
            <p className="mt-1 max-w-xl text-xs text-muted-foreground">Prediction records will appear when the saved forecast service is available. No illustrative or synthetic probabilities are displayed.</p>
          </>
        )}
      </div>
    </section>
  );
}