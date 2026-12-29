import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { primaryNavigation, isPrimaryNavigationActive } from "@/routes/primaryNavigation";

const MobileNav = () => {
  const location = useLocation();
  return <nav aria-label="Primary mobile navigation" className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-[#080d0a]/95 backdrop-blur-2xl md:hidden safe-area-bottom">
    <div className="flex items-center justify-around px-1 py-1">
      {primaryNavigation.map((tab) => {
        const active = isPrimaryNavigationActive(tab.key, location.pathname);
        return <Link key={tab.key} to={tab.to} aria-current={active ? "page" : undefined} className="relative flex min-h-[52px] min-w-0 flex-1 flex-col items-center justify-center px-1 py-1.5 focus-visible:z-10 focus-visible:rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-primary">
          {active && <motion.div layoutId="mobile-nav-indicator" className="absolute -top-0.5 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-full bg-primary" />}
          <motion.div whileTap={{ scale: 0.9 }} className={active ? "flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 text-primary" : "flex h-8 w-8 items-center justify-center rounded-xl text-white/45"}><tab.icon aria-hidden="true" className="h-[18px] w-[18px]" /></motion.div>
          <span className={active ? "mt-0.5 text-[10px] font-semibold text-primary" : "mt-0.5 text-[10px] font-medium text-white/45"}>{tab.label}</span>
        </Link>;
      })}
    </div>
  </nav>;
};
export default MobileNav;
