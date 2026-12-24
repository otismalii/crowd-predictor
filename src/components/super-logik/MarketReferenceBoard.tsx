import { useBetSlip } from "@/contexts/BetSlipContext";
import { Button } from "@/components/ui/button";
import { effectiveOdds, selectionLabel } from "@/types/sportsbook";
import type { Fixture, MarketDefinition, MatchOdds } from "@/types/sportsbook";
import { Check, Plus } from "lucide-react";

export default function MarketReferenceBoard({ fixture, odds, markets }: { fixture: Fixture; odds: MatchOdds[]; markets: MarketDefinition[] }) {
  const { has, toggleSelection } = useBetSlip();
  const available = markets.map((market) => ({ market, rows: odds.filter((row) => row.market === market.key && !row.is_suspended) })).filter((group) => group.rows.length > 0);
  if (!available.length) return <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">No current market reference data for this fixture.</div>;
  return <div className="space-y-3">
    {available.map(({ market, rows }) => <section key={market.key} className="rounded-xl border border-border/60 bg-card/50 p-3">
      <h3 className="mb-2 text-sm font-semibold">{market.display_name}</h3>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {rows.map((row) => {
          const label = selectionLabel(row.market, row.selection, row.line, fixture.home_team?.name, fixture.away_team?.name);
          const price = effectiveOdds(row);
          const saved = has(row.match_id, row.market, row.selection, row.line);
          return <div key={row.id} className="flex items-center justify-between gap-3 rounded-lg bg-muted/30 px-3 py-2.5">
            <div className="min-w-0"><p className="truncate text-xs font-semibold">{label}</p><p className="mt-0.5 text-[10px] text-muted-foreground">Market reference · {price.toFixed(2)}</p></div>
            <Button size="sm" variant={saved ? "secondary" : "outline"} className="shrink-0" onClick={() => toggleSelection({ matchId: fixture.id, market: row.market, selection: row.selection, line: row.line, odds: price, matchLabel: (fixture.home_team?.name || "Home") + " vs " + (fixture.away_team?.name || "Away"), marketLabel: market.display_name, selectionLabel: label, kickoffAt: fixture.kickoff_at, priceSource: "market_reference" })}>
              {saved ? <><Check className="mr-1 h-3.5 w-3.5" />Saved</> : <><Plus className="mr-1 h-3.5 w-3.5" />Add</>}
            </Button>
          </div>;
        })}
      </div>
    </section>)}
  </div>;
}
