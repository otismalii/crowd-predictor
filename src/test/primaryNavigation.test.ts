import { describe, expect, it } from "vitest";
import { isPrimaryNavigationActive, primaryNavigation } from "@/routes/primaryNavigation";

describe("primary navigation route matching", () => {
  it("exposes exactly five canonical destinations in the agreed order", () => {
    expect(primaryNavigation.map(({ key, to, label }) => [key, to, label])).toEqual([
      ["today", "/", "Today"],
      ["matches", "/sports", "Matches"],
      ["intel", "/intelligence", "Intel"],
      ["slips", "/my-slips", "My Slips"],
      ["performance", "/performance", "Performance"],
    ]);
  });

  it("keeps Today exclusive to the canonical home route", () => {
    expect(isPrimaryNavigationActive("today", "/")).toBe(true);
    expect(isPrimaryNavigationActive("today", "/sports")).toBe(false);
  });

  it("groups fixture, team and match routes under Matches", () => {
    for (const path of ["/sports", "/sports/premier-league", "/match/fixture-id", "/club/arsenal", "/teams", "/my-matches", "/players", "/calendar"]) {
      expect(isPrimaryNavigationActive("matches", path)).toBe(true);
    }
    expect(isPrimaryNavigationActive("matches", "/intelligence")).toBe(false);
  });

  it("keeps Intel, My Slips and Performance distinct", () => {
    expect(isPrimaryNavigationActive("intel", "/intelligence")).toBe(true);
    expect(isPrimaryNavigationActive("intel", "/intelligence/predictions")).toBe(true);
    expect(isPrimaryNavigationActive("slips", "/my-slips")).toBe(true);
    expect(isPrimaryNavigationActive("slips", "/my-bets")).toBe(false);
    expect(isPrimaryNavigationActive("performance", "/performance")).toBe(true);
    expect(isPrimaryNavigationActive("intel", "/my-slips")).toBe(false);
  });
});
