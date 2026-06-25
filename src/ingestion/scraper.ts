import type { ConnectorInterface, CanonicalRecords } from "./types";

export class ScraperConnector implements ConnectorInterface {
  readonly name = "scraper";

  async fetch(): Promise<CanonicalRecords> {
    throw new Error(
      "ScraperConnector: not configured in filler mode. Implement Playwright/Puppeteer scraping for Procare and similar sources in Phase 2."
    );
  }
}
