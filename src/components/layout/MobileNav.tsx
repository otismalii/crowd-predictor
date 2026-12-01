import { Link, useLocation } from "react-router-dom";
import { Radio, Brain, Users, Rocket, User } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";

const MobileNav = () => {
  const location = useLocation();
  const { user } = useAuth();
  const tabs = [
    { to: "/sports", label: "Live", icon: Radio },
    { to: "/intelligence", label: "Intel", icon: Brain },
    { to: "/my-matches", label: "My Teams", icon: Users },
    { to: "/crash", label: "Pop It", icon: Rocket },
    { to: user ? "/profile/" + user.id : "/auth", label: user ? "Profile" : "Sign in", icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border/50 bg-background/95 backdrop-blur-xl md:hidden safe-area-bottom">
      <div className="flex items-center justify-around px-1 py-1">
        {tabs.map((tab) => {
          const isActive = tab.to === "/sports"
            ? location.pathname === "/" || location.pathname.startsWith("/sports") || location.pathname === "/match/" + location.pathname.split("/")[2]
            : tab.to === "/my-matches"
              ? location.pathname === "/my-matches" || location.pathname === "/teams"
              : location.pathname.startsWith(tab.to);
          return (
            <Link key={tab.label} to={tab.to} className="relative flex min-w-0 flex-1 flex-col items-center justify-center px-1 py-2">
              {isActive && <motion.div layoutId="mobile-nav-indicator" className="absolute -top-0.5 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-full bg-primary" transition={{ type: "spring", stiffness: 400, damping: 30 }} />}
              <motion.div whileTap={{ scale: 0.88 }} className={isActive ? "flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 text-primary" : "flex h-8 w-8 items-center justify-center rounded-xl text-muted-foreground"}>
                <tab.icon className="h-[18px] w-[18px]" />
              </motion.div>
              <span className={isActive ? "mt-0.5 text-[10px] font-semibold text-primary" : "mt-0.5 text-[10px] font-medium text-muted-foreground"}>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileNav;
