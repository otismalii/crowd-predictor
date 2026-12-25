import { describe, expect, it } from "vitest";
import { isPrimaryNavigationActive } from "@/routes/primaryNavigation";

describe("primary navigation route matching", () => {
  it("keeps Today exclusive to the canonical home route", () => {
    expect(isPrimaryNavigationActive("today", "/")).toBe(true);
    expect(isPrimaryNavigationActive("today", "/sports")).toBe(false);
  });

  it("groups fixture, team and match routes under Matches", () => {
    expect(isPrimaryNavigationActive("matches", "/sports")).toBe(true);
    expect(isPrimaryNavigationActive("matches", "/sports/premier-league")).toBe(true);
    expect(isPrimaryNavigationActive("matches", "/match/fixture-id")).toBe(true);
    expect(isPrimaryNavigationActive("matches", "/club/arsenal")).toBe(true);
    expect(isPrimaryNavigationActive("matches", "/players")).toBe(true);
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
