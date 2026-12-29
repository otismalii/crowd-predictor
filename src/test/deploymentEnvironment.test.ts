import { describe, expect, it } from "vitest";
import { getDeploymentEnvironment } from "@/lib/deploymentEnvironment";

describe("deployment environment classification", () => {
  it("recognizes Vercel production, preview and development values", () => {
    expect(getDeploymentEnvironment("production")).toBe("production");
    expect(getDeploymentEnvironment("preview")).toBe("preview");
    expect(getDeploymentEnvironment("development")).toBe("development");
  });

  it("normalizes supported aliases", () => {
    expect(getDeploymentEnvironment(" PROD ")).toBe("production");
    expect(getDeploymentEnvironment("dev")).toBe("development");
  });

  it("does not guess production when the environment is missing or unknown", () => {
    expect(getDeploymentEnvironment(undefined)).toBe("unknown");
    expect(getDeploymentEnvironment("staging")).toBe("unknown");
    expect(getDeploymentEnvironment("")).toBe("unknown");
  });
});
