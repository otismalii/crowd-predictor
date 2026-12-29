import { BrainCircuit } from "lucide-react";
import type { Fixture } from "@/types/sportsbook";

export default function MatchPredictionPanel({ fixture }: { fixture: Fixture }) {
  const home = fixture.home_team?.name ?? "Home";
  const away = fixture.away_team?.name ?? "Away";

  return (
    <section className="space-y-4">
      <div className="flex items-start gap-3">
        <BrainCircuit className="mt-1 h-5 w-5 shrink-0 text-primary" />
        <div>
          <p className="pitch-kicker">Super Logik / Published model output</p>
          <h2 className="pitch-section-title mt-1">Match intelligence</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Forecasts are shown only when a supported, persisted model service is connected.
          </p>
        </div>
      </div>
      <div className="pitch-empty" role="status">
        <BrainCircuit className="mx-auto h-7 w-7 text-muted-foreground/50" />
        <p className="mt-3 font-semibold">Published predictions are not connected in this environment</p>
        <p className="mt-1 max-w-xl text-xs text-muted-foreground">
          No verified forecast is available for {home} vs {away}. Betwise will not substitute example probabilities, estimated odds or fabricated confidence.
        </p>
      </div>
    </section>
  );
}
