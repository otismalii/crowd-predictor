import { Link } from "react-router-dom";
import { BetwiseMark } from "@/components/brand/FootballGlyphs";

const footerLinks = [
  { label: "Matchday", to: "/sports" },
  { label: "Intelligence", to: "/intelligence" },
  { label: "Club directory", to: "/teams" },
  { label: "Player index", to: "/players" },
  { label: "Calendar", to: "/calendar" },
];

const infoLinks = [
  { label: "My clubs", to: "/my-matches" },
  { label: "Leaderboard", to: "/leaderboard" },
  { label: "My Bets", to: "/my-bets" },
  { label: "Rules & safety", to: "/rules" },
];

const Footer = () => (
  <footer className="border-t border-border/50 bg-card/30 py-10">
    <div className="container">
      <div className="grid gap-8 sm:grid-cols-3 mb-8">
        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <BetwiseMark size={34} />
            <span className="font-display text-lg font-extrabold tracking-[.16em] text-primary">BETWISE.</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Kenya's sportsbook and Pop It. Live football odds, automatic settlement and M-Pesa payouts. 18+ only.
          </p>
        </div>

        <div>
          <h4 className="font-display text-xs font-bold tracking-wider text-foreground mb-3">NAVIGATE</h4>
          <div className="flex flex-col gap-1.5">
            {footerLinks.map(l => (
              <Link key={l.to} to={l.to} className="text-xs text-muted-foreground hover:text-foreground transition-colors">{l.label}</Link>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-display text-xs font-bold tracking-wider text-foreground mb-3">PLATFORM</h4>
          <div className="flex flex-col gap-1.5">
            {infoLinks.map(l => (
              <Link key={l.to} to={l.to} className="text-xs text-muted-foreground hover:text-foreground transition-colors">{l.label}</Link>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-border/30 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-muted-foreground/60">
        <span>Betwise · the football intelligence and fan hub <span className="text-primary font-semibold">by LionByte</span></span>
        <span>&copy; {new Date().getFullYear()} Betwise. All rights reserved.</span>
      </div>
    </div>
  </footer>
);

export default Footer;
