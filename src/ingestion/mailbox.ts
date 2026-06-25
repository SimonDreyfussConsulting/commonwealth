import type { ConnectorInterface, CanonicalRecords } from "./types";

export class MailboxConnector implements ConnectorInterface {
  readonly name = "mailbox";

  async fetch(): Promise<CanonicalRecords> {
    throw new Error(
      "MailboxConnector: not configured in filler mode. Wire Gmail/Yahoo OAuth and parsing logic in Phase 2."
    );
  }
}
