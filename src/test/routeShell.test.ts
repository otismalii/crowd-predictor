import { describe, expect, it } from "vitest";
import { getRouteShell } from "@/routes/routeShell";

describe("route shell ownership", () => {
  it("uses public chrome on customer-facing routes", () => {
    expect(getRouteShell("/").showPublicChrome).toBe(true);
    expect(getRouteShell("/match/fixture-1").showPublicChrome).toBe(true);
    expect(getRouteShell("/profile/member-1").showPublicChrome).toBe(true);
  });

  it("keeps authentication and OAuth screens outside public chrome", () => {
    expect(getRouteShell("/auth").showPublicChrome).toBe(false);
    expect(getRouteShell("/reset-password").showPublicChrome).toBe(false);
    expect(getRouteShell("/.lovable/oauth/consent").showPublicChrome).toBe(false);
  });

  it("keeps every admin route inside the admin shell", () => {
    expect(getRouteShell("/admin").showPublicChrome).toBe(false);
    expect(getRouteShell("/admin/governance/users").showPublicChrome).toBe(false);
    expect(getRouteShell("/administrator").showPublicChrome).toBe(true);
  });
});
