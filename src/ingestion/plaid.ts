import type { ConnectorInterface, CanonicalRecords } from "./types";

export class PlaidConnector implements ConnectorInterface {
  readonly name = "plaid";

  async fetch(): Promise<CanonicalRecords> {
    throw new Error(
      "PlaidConnector: not configured in filler mode. Set DATA_MODE=live and provide Plaid credentials to enable."
    );
  }
}
