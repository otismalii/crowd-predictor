import { Link, useLocation } from "react-router-dom";
import { House, CalendarDays, ClipboardList, ChartNoAxesCombined, User } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";

const MobileNav = () => {
  const location = useLocation();
  const { user } = useAuth();
  const tabs = [
    { to: "/", label: "Today", icon: House },
    { to: "/sports", label: "Matches", icon: CalendarDays },
    { to: "/my-slips", label: "My Slips", icon: ClipboardList },
    { to: "/performance", label: "Performance", icon: ChartNoAxesCombined },
    { to: user ? "/profile/" + user.id : "/auth", label: "Profile", icon: User },
  ];
  return <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-[#080d0a]/95 backdrop-blur-2xl md:hidden safe-area-bottom">
    <div className="flex items-center justify-around px-1 py-1">
      {tabs.map((tab) => {
        const active = tab.to === "/" ? location.pathname === "/" : location.pathname === tab.to || (tab.to === "/sports" && location.pathname.startsWith("/match/"));
        return <Link key={tab.label} to={tab.to} className="relative flex min-w-0 flex-1 flex-col items-center justify-center px-1 py-2">
          {active && <motion.div layoutId="mobile-nav-indicator" className="absolute -top-0.5 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-full bg-primary" />}
          <motion.div whileTap={{ scale: 0.9 }} className={active ? "flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 text-primary" : "flex h-8 w-8 items-center justify-center rounded-xl text-white/45"}><tab.icon className="h-[18px] w-[18px]" /></motion.div>
          <span className={active ? "mt-0.5 text-[10px] font-semibold text-primary" : "mt-0.5 text-[10px] font-medium text-white/45"}>{tab.label}</span>
        </Link>;
      })}
    </div>
  </nav>;
};
export default MobileNav;
