export type DeploymentEnvironment = "production" | "preview" | "development" | "unknown";

/**
 * Normalize the explicit deployment environment injected by the build.
 * Unknown or missing values must never be presented as production.
 */
export function getDeploymentEnvironment(value: string | undefined): DeploymentEnvironment {
  switch (value?.trim().toLowerCase()) {
    case "production":
    case "prod":
      return "production";
    case "preview":
      return "preview";
    case "development":
    case "dev":
      return "development";
    default:
      return "unknown";
  }
}
