import { getConfig } from "@/lib/config";
import { FillerConnector } from "./filler";
import type { ConnectorInterface } from "./types";

export function getActiveConnector(): ConnectorInterface {
  const config = getConfig();
  if (config.dataMode === "filler") {
    return new FillerConnector();
  }
  // Phase 2+: wire live connectors here based on account ingestion_strategy.
  throw new Error(
    "Live mode connector routing is not yet implemented. Set DATA_MODE=filler for Phase 1."
  );
}

export type { ConnectorInterface, CanonicalRecords } from "./types";
