import { Link, useLocation } from "react-router-dom";
import { Radio, Brain, Shield, CalendarDays, User } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";

const MobileNav = () => {
  const location = useLocation();
  const { user } = useAuth();
  const tabs = [
    { to: "/sports", label: "Live", icon: Radio },
    { to: "/intelligence", label: "Intel", icon: Brain },
    { to: "/teams", label: "Clubs", icon: Shield },
    { to: "/calendar", label: "Calendar", icon: CalendarDays },
    { to: user ? "/profile/" + user.id : "/auth", label: user ? "Profile" : "Sign in", icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-[#08100c]/90 backdrop-blur-2xl md:hidden safe-area-bottom">
      <div className="flex items-center justify-around px-1 py-1">
        {tabs.map((tab) => {
          const isActive = tab.to === "/sports"
            ? location.pathname === "/" || location.pathname.startsWith("/sports") || location.pathname.startsWith("/match/")
            : tab.to === "/teams"
              ? ["/teams", "/my-matches", "/club/", "/players"].some((path) => location.pathname.startsWith(path))
              : location.pathname.startsWith(tab.to);
          return (
            <Link key={tab.label} to={tab.to} className="relative flex min-w-0 flex-1 flex-col items-center justify-center px-1 py-2">
              {isActive && <motion.div layoutId="mobile-nav-indicator" className="absolute -top-0.5 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-full bg-primary shadow-[0_0_12px_rgba(186,255,103,.65)]" transition={{ type: "spring", stiffness: 400, damping: 30 }} />}
              <motion.div whileTap={{ scale: 0.88 }} className={isActive ? "flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 text-primary" : "flex h-8 w-8 items-center justify-center rounded-xl text-white/45"}>
                <tab.icon className="h-[18px] w-[18px]" />
              </motion.div>
              <span className={isActive ? "mt-0.5 text-[10px] font-semibold text-primary" : "mt-0.5 text-[10px] font-medium text-white/45"}>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileNav;