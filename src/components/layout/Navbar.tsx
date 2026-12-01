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
import { LogOut, User, Menu, X, Radio, Brain, Users, Trophy, Shield, Wallet, BarChart3 } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import NotificationBell from "@/components/NotificationBell";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import WalletBalance from "@/components/WalletBalance";
import logoImg from "@/assets/betwise-crest.png";

const navLinks = [
  { to: "/sports", label: "Live scores", icon: Radio },
  { to: "/intelligence", label: "Intelligence", icon: Brain },
  { to: "/my-matches", label: "My Teams", icon: Users },
  { to: "/teams", label: "Find teams", icon: Trophy },
  { to: "/crash", label: "Pop It", icon: BarChart3 },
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
    if (path === "/my-matches") return location.pathname === "/my-matches" || location.pathname === "/teams";
    return location.pathname.startsWith(path);
  };

  return (
    <nav className={scrolled
      ? "sticky top-0 z-50 border-b border-border/50 bg-background/90 shadow-sm backdrop-blur-xl"
      : "sticky top-0 z-50 border-b border-border/30 bg-background/60 backdrop-blur-md"}>
      <div className="container flex h-14 items-center justify-between">
        <Link to="/" className="group flex items-center gap-2">
          <motion.img src={logoImg} alt="Betwise" className="h-7 w-7 object-contain" whileHover={{ rotate: 10, scale: 1.1 }} transition={{ type: "spring", stiffness: 300 }} />
          <span className="font-display text-lg font-bold tracking-wider text-foreground">BETWISE</span>
        </Link>

        <div className="hidden items-center gap-0.5 lg:flex">
          {navLinks.map((link) => (
            <Link key={link.to} to={link.to} className={isActive(link.to)
              ? "relative flex items-center gap-1.5 rounded-md bg-primary/5 px-3 py-2 text-sm font-medium text-primary"
              : "relative flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"}>
              <link.icon className="h-4 w-4" />{link.label}
              {isActive(link.to) && <motion.div layoutId="nav-indicator" className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-primary" />}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <div className="hidden items-center gap-2 md:flex">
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
          <div className="flex items-center gap-1 md:hidden">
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
              {navLinks.map((link) => (
                <Link key={link.to} to={link.to} onClick={() => setMobileOpen(false)} className={isActive(link.to)
                  ? "flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-2.5 text-sm font-medium text-primary"
                  : "flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted/50"}>
                  <link.icon className="h-4 w-4" />{link.label}
                </Link>
              ))}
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
