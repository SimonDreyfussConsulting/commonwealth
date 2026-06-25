import type { ConnectorInterface, CanonicalRecords } from "./types";

export class SimpleFinConnector implements ConnectorInterface {
  readonly name = "simplefin";

  async fetch(): Promise<CanonicalRecords> {
    throw new Error(
      "SimpleFinConnector: not configured in filler mode. Set DATA_MODE=live and provide SimpleFin credentials to enable."
    );
  }
}
