import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogOut, User, Menu, X, Radio, Brain, Users, Trophy, Shield, Wallet, CalendarDays, Star, ChevronDown } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import NotificationBell from "@/components/NotificationBell";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import WalletBalance from "@/components/WalletBalance";
import { BetwiseMark } from "@/components/brand/FootballGlyphs";

const primaryLinks = [
  { to: "/sports", label: "Matchday", icon: Radio },
  { to: "/intelligence", label: "Intel", icon: Brain },
  { to: "/calendar", label: "Calendar", icon: CalendarDays },
];

const Navbar = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!user) { setIsAdmin(false); return; }
    supabase.rpc("has_role", { _user_id: user.id, _role: "admin" }).then(({ data }) => setIsAdmin(data === true));
  }, [user]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const isActive = (path: string) => {
    if (path === "/sports") return location.pathname === "/" || location.pathname.startsWith("/sports") || location.pathname.startsWith("/match/");
    if (path === "/calendar") return location.pathname.startsWith("/calendar");
    if (path === "/intelligence") return location.pathname.startsWith("/intelligence");
    return location.pathname.startsWith(path);
  };
  const clubsActive = ["/teams", "/my-matches", "/club/", "/players"].some((path) => location.pathname.startsWith(path));

  return (
    <nav className={scrolled
      ? "sticky top-0 z-50 border-b border-white/10 bg-[#08100c]/90 shadow-[0_12px_50px_-30px_rgba(0,0,0,.8)] backdrop-blur-2xl"
      : "sticky top-0 z-50 border-b border-white/[.07] bg-[#08100c]/75 backdrop-blur-xl"}>
      <div className="container flex h-14 items-center justify-between">
        <Link to="/" className="group flex items-center gap-2">
          <motion.span whileHover={{ rotate: -5, scale: 1.06 }} transition={{ type: "spring", stiffness: 300 }} className="inline-flex">
            <BetwiseMark size={34} />
          </motion.span>
          <span className="font-display text-lg font-extrabold tracking-[.16em] text-foreground">BETWISE<span className="ml-1 text-primary">.</span></span>
        </Link>

        <div className="hidden items-center gap-0.5 lg:flex">
          {primaryLinks.map((link) => (
            <Link key={link.to} to={link.to} className={isActive(link.to)
              ? "relative flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-semibold text-primary"
              : "relative flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium text-white/65 transition-colors hover:bg-white/[.05] hover:text-white"}>
              <link.icon className="h-4 w-4" />{link.label}
              {isActive(link.to) && <motion.div layoutId="nav-indicator" className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full bg-primary shadow-[0_0_14px_rgba(186,255,103,.7)]" />}
            </Link>
          ))}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className={clubsActive ? "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-semibold text-primary" : "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium text-white/65 transition-colors hover:bg-white/[.05] hover:text-white"}>
                <Shield className="h-4 w-4" /> Clubs & players <ChevronDown className="h-3.5 w-3.5 opacity-60" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-60 border-white/10 bg-[#101a14]/95 p-2 text-white shadow-2xl backdrop-blur-2xl">
              <DropdownMenuLabel className="px-2 text-[10px] uppercase tracking-[.18em] text-white/40">Your football universe</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => navigate("/my-matches")} className="gap-2 rounded-lg py-2.5 focus:bg-white/10 focus:text-white"><Star className="h-4 w-4 text-primary" /> My clubs & fixtures</DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/teams")} className="gap-2 rounded-lg py-2.5 focus:bg-white/10 focus:text-white"><Shield className="h-4 w-4 text-primary" /> Club directory</DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/players")} className="gap-2 rounded-lg py-2.5 focus:bg-white/10 focus:text-white"><Users className="h-4 w-4 text-primary" /> Player index</DropdownMenuItem>
              <DropdownMenuSeparator className="bg-white/10" />
              <DropdownMenuItem onClick={() => navigate("/calendar")} className="gap-2 rounded-lg py-2.5 focus:bg-white/10 focus:text-white"><CalendarDays className="h-4 w-4 text-primary" /> Match calendar</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center gap-1">
          <div className="hidden items-center gap-2 lg:flex">
            <Link to="/crash" className="rounded-lg px-3 py-2 text-[11px] font-bold uppercase tracking-[.12em] text-amber-300/90 transition-colors hover:bg-amber-300/10">Pop It</Link>
            {user && <WalletBalance />}
            {user && <NotificationBell />}
            <ThemeToggle />
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild><Button variant="ghost" size="sm" className="ml-1 h-8 w-8 p-0"><User className="h-4 w-4" /></Button></DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel className="text-xs">Account</DropdownMenuLabel>
                  <DropdownMenuItem onClick={() => navigate("/my-bets")}><Trophy className="mr-2 h-4 w-4" /> My Bets</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("/wallet")}><Wallet className="mr-2 h-4 w-4" /> Wallet</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("/profile/" + user.id)}><User className="mr-2 h-4 w-4" /> Profile</DropdownMenuItem>
                  {isAdmin && <><DropdownMenuSeparator /><DropdownMenuItem onClick={() => navigate("/admin")} className="text-primary"><Shield className="mr-2 h-4 w-4" /> Control Room</DropdownMenuItem></>}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="text-destructive"><LogOut className="mr-2 h-4 w-4" /> Sign out</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button onClick={() => navigate("/auth")} size="sm" className="ml-1 h-8">Sign in</Button>
            )}
          </div>
          <div className="flex items-center gap-1 lg:hidden">
            {user && <NotificationBell />}
            <button type="button" aria-label={mobileOpen ? "Close menu" : "Open menu"} className="p-2 text-foreground" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-border/50 bg-background/95 backdrop-blur-xl lg:hidden">
            <div className="flex flex-col gap-1 p-3">
              <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-[.18em] text-white/35">Matchday</p>
              {primaryLinks.map((link) => (
                <Link key={link.to} to={link.to} onClick={() => setMobileOpen(false)} className={isActive(link.to)
                  ? "flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-2.5 text-sm font-semibold text-primary"
                  : "flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-white/70 hover:bg-white/[.05]"}>
                  <link.icon className="h-4 w-4" />{link.label}
                </Link>
              ))}
              <p className="px-3 pb-1 pt-3 text-[10px] font-bold uppercase tracking-[.18em] text-white/35">Clubs & players</p>
              <Link to="/my-matches" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-white/70 hover:bg-white/[.05]"><Star className="h-4 w-4" />My clubs & fixtures</Link>
              <Link to="/teams" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-white/70 hover:bg-white/[.05]"><Shield className="h-4 w-4" />Club directory</Link>
              <Link to="/players" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-white/70 hover:bg-white/[.05]"><Users className="h-4 w-4" />Player index</Link>
              <Link to="/calendar" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-white/70 hover:bg-white/[.05]"><CalendarDays className="h-4 w-4" />Match calendar</Link>
              <Link to="/crash" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-amber-300 hover:bg-amber-300/10">Pop It</Link>
              {user ? (
                <>
                  <div className="my-1 h-px bg-border/50" />
                  <Link to="/my-bets" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-muted-foreground"><Trophy className="h-4 w-4" />My Bets</Link>
                  <Link to="/wallet" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-muted-foreground"><Wallet className="h-4 w-4" />Wallet</Link>
                  <Link to={"/profile/" + user.id} onClick={() => setMobileOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-muted-foreground"><User className="h-4 w-4" />Profile</Link>
                  {isAdmin && <Link to="/admin" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-primary"><Shield className="h-4 w-4" />Control Room</Link>}
                  <button onClick={() => { handleSignOut(); setMobileOpen(false); }} className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-destructive"><LogOut className="h-4 w-4" />Sign out</button>
                </>
              ) : (
                <Button onClick={() => { navigate("/auth"); setMobileOpen(false); }} className="mt-1">Sign in</Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
