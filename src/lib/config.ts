/**
 * Shared config loader.
 * Reads non-secret configuration from environment variables.
 * Secret values are always fetched via getSecret(), never here.
 */

export type DataMode = "filler" | "live";

export interface AppConfig {
  dataMode: DataMode;
  secretsProvider: string;
  gatewayModel: string | null;
  gatewayBaseUrl: string | null;
}

let _config: AppConfig | null = null;

export function getConfig(): AppConfig {
  if (_config) return _config;

  const rawMode = process.env.DATA_MODE ?? "filler";
  if (rawMode !== "filler" && rawMode !== "live") {
    throw new Error(`Invalid DATA_MODE: "${rawMode}". Valid values: filler, live`);
  }

  _config = {
    dataMode: rawMode as DataMode,
    secretsProvider: process.env.SECRETS_PROVIDER ?? "env",
    gatewayModel: process.env.GATEWAY_MODEL || null,
    gatewayBaseUrl: process.env.GATEWAY_BASE_URL || null,
  };

  return _config;
}
