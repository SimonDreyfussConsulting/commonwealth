import type { ConnectorInterface, CanonicalRecords } from "./types";

export class DocumentConnector implements ConnectorInterface {
  readonly name = "document";

  async fetch(): Promise<CanonicalRecords> {
    throw new Error(
      "DocumentConnector: not configured in filler mode. Implement PDF/statement parsing in Phase 2."
    );
  }
}
