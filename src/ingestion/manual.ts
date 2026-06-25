import type { ConnectorInterface, CanonicalRecords } from "./types";

export class ManualConnector implements ConnectorInterface {
  readonly name = "manual";

  async fetch(): Promise<CanonicalRecords> {
    throw new Error(
      "ManualConnector: not configured in filler mode. Implement CSV/manual-entry import in Phase 2."
    );
  }
}
