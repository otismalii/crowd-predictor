import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LockKeyhole, TicketCheck, ArrowUpRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const DailyFreeBetProgress = ({ userId }: { userId: string }) => {
  const [count, setCount] = useState<number | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    supabase.from("match_votes").select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .gte("created_at", start.toISOString())
      .lt("created_at", end.toISOString())
      .then(({ count: votes, error: queryError }) => {
        if (!active) return;
        if (queryError) setError(true);
        else setCount(votes || 0);
      });
    return () => { active = false; };
  }, [userId]);

  const completed = (count || 0) > 0;
  const progress = completed ? 100 : 0;

  return (
    <section className="pitch-glass relative overflow-hidden rounded-2xl p-4 sm:p-5">
      <div className="pitch-progress-aura" />
      <div className="relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2"><TicketCheck className="h-4 w-4 text-primary" /><p className="pitch-kicker">Daily free-bet track</p></div>
          <span className="pitch-mini-tag"><LockKeyhole className="mr-1 inline h-3 w-3" /> Reward rules not active</span>
        </div>
        <div className="mt-3 flex items-end justify-between gap-3">
          <div><h3 className="font-display text-2xl font-bold">Your matchday progress</h3><p className="mt-1 text-xs text-muted-foreground">{error ? "Today's pick activity could not be read." : completed ? "A match pick is on record for today." : count === null ? "Checking today's activity…" : "No match pick recorded today."}</p></div>
          <span className="font-display text-2xl font-bold tabular-nums text-primary">{count === null ? "—" : completed ? "1/1" : "0/1"}</span>
        </div>
        <div className="pitch-progress-track mt-4"><span style={{ width: progress + "%" }} /></div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[10px] leading-4 text-muted-foreground">Activity meter only. No free-bet credit is issued until a server-side promotion rule is published and enabled.</p>
          <Link to="/sports" className="shrink-0 text-[10px] font-bold text-primary">Open matchday <ArrowUpRight className="ml-1 inline h-3 w-3" /></Link>
        </div>
      </div>
    </section>
  );
};

export default DailyFreeBetProgress;
