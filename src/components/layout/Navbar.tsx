import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { LogOut, User, Shield, BrainCircuit, ClipboardList, ChartNoAxesCombined, House, CalendarDays, CreditCard } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import NotificationBell from "@/components/NotificationBell";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BetwiseMark } from "@/components/brand/FootballGlyphs";

const links = [
  { to: "/", label: "Today", icon: House },
  { to: "/sports", label: "Matches", icon: CalendarDays },
  { to: "/my-slips", label: "My Slips", icon: ClipboardList },
  { to: "/performance", label: "Performance", icon: ChartNoAxesCombined },
  { to: "/intelligence", label: "Intel", icon: BrainCircuit },
];

export default function Navbar() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let active = true;
    if (!user) { setIsAdmin(false); return; }
    supabase.rpc("has_role", { _user_id: user.id, _role: "admin" }).then(({ data }) => {
      if (active) setIsAdmin(data === true);
    });
    return () => { active = false; };
  }, [user?.id]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const active = (to: string) => to === "/" ? location.pathname === "/" : location.pathname === to || (to === "/sports" && location.pathname.startsWith("/match/"));
  return <nav className="sticky top-0 z-40 border-b border-white/10 bg-[#080d0a]/90 backdrop-blur-xl">
    <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
      <Link to="/" className="flex items-center gap-2.5">
        <motion.span whileHover={{ rotate: -4, scale: 1.04 }} className="inline-flex"><BetwiseMark size={34} /></motion.span>
        <span className="font-display text-lg font-black tracking-[.14em] text-foreground">BETWISE<span className="text-primary">.</span></span>
        <span className="hidden border-l border-white/15 pl-2 text-[9px] font-semibold uppercase tracking-[.15em] text-white/40 xl:inline">Powered by Super Logik</span>
      </Link>
      <div className="hidden items-center gap-1 lg:flex">
        {links.map((item) => <Link key={item.to} to={item.to} className={active(item.to) ? "relative flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-primary" : "flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-white/55 transition hover:bg-white/5 hover:text-white"}>
          <item.icon className="h-4 w-4" />{item.label}
          {active(item.to) && <motion.span layoutId="betwise-nav-active" className="absolute inset-x-3 -bottom-1 h-0.5 rounded-full bg-primary" />}
        </Link>)}
      </div>
      <div className="flex items-center gap-2">
        <div className="hidden items-center gap-2 sm:flex">{user && <NotificationBell />}<ThemeToggle /></div>
        {user ? <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="outline" size="sm" className="h-9 gap-2 border-white/10 bg-white/[.03]"><User className="h-4 w-4" /><span className="hidden max-w-28 truncate sm:inline">{profile?.username || "Account"}</span></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel>Account</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => navigate("/profile/" + user.id)}><User className="mr-2 h-4 w-4" />Profile</DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate("/subscription")}><CreditCard className="mr-2 h-4 w-4" />Subscription</DropdownMenuItem>
            {isAdmin && <><DropdownMenuSeparator /><DropdownMenuItem onClick={() => navigate("/admin")}><Shield className="mr-2 h-4 w-4" />Admin</DropdownMenuItem></>}
            <DropdownMenuSeparator /><DropdownMenuItem onClick={handleSignOut} className="text-destructive"><LogOut className="mr-2 h-4 w-4" />Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu> : <Button size="sm" onClick={() => navigate("/auth")}>Sign in</Button>}
      </div>
    </div>
  </nav>;
}
