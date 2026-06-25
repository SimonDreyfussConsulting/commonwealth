import type { ConnectorInterface, CanonicalRecords } from "./types";

export class TellerConnector implements ConnectorInterface {
  readonly name = "teller";

  async fetch(): Promise<CanonicalRecords> {
    throw new Error(
      "TellerConnector: not configured in filler mode. Set DATA_MODE=live and provide Teller credentials to enable."
    );
  }
}
