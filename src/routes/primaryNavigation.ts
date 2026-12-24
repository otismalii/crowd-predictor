import {
  BrainCircuit,
  CalendarDays,
  ChartNoAxesCombined,
  ClipboardList,
  House,
} from "lucide-react";

export const primaryNavigation = [
  { key: "today", to: "/", label: "Today", icon: House },
  { key: "matches", to: "/sports", label: "Matches", icon: CalendarDays },
  { key: "intel", to: "/intelligence", label: "Intel", icon: BrainCircuit },
  { key: "slips", to: "/my-slips", label: "My Slips", icon: ClipboardList },
  { key: "performance", to: "/performance", label: "Performance", icon: ChartNoAxesCombined },
] as const;

export type PrimaryNavigationKey = (typeof primaryNavigation)[number]["key"];

export function isPrimaryNavigationActive(key: PrimaryNavigationKey, pathname: string): boolean {
  switch (key) {
    case "today":
      return pathname === "/";
    case "matches":
      return pathname === "/sports"
        || pathname.startsWith("/sports/")
        || pathname.startsWith("/match/")
        || pathname === "/teams"
        || pathname === "/my-matches"
        || pathname.startsWith("/club/")
        || pathname === "/players"
        || pathname === "/calendar";
    case "intel":
      return pathname === "/intelligence" || pathname.startsWith("/intelligence/");
    case "slips":
      return pathname === "/my-slips";
    case "performance":
      return pathname === "/performance" || pathname === "/leaderboard";
  }
}
