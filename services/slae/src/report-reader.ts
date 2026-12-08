import { parseSlaeReport, type SlaeReport } from "./contracts";

/**
 * Consumer-side capability deliberately exposes reads only.
 * The publishing/storage implementation belongs to the isolated SLAE service.
 */
export interface PublishedReportReader {
  getById(reportId: string): Promise<unknown | null>;
  getByFixtureId(fixtureId: string): Promise<readonly unknown[]>;
}

export async function retrievePublishedReport(
  reader: PublishedReportReader,
  reportId: string,
): Promise<SlaeReport | null> {
  if (!reportId.trim()) throw new Error("REPORT_ID_REQUIRED");
  const raw = await reader.getById(reportId);
  return raw === null ? null : parseSlaeReport(raw);
}

export async function retrieveFixtureReports(
  reader: PublishedReportReader,
  fixtureId: string,
): Promise<readonly SlaeReport[]> {
  if (!fixtureId.trim()) throw new Error("FIXTURE_ID_REQUIRED");
  const reports = await reader.getByFixtureId(fixtureId);
  return Object.freeze(reports.map(parseSlaeReport));
}
