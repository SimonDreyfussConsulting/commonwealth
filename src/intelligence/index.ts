/**
 * Intelligence stubs - Phase 1.
 * Phase 2+: implement the deterministic Policy Engine and market-macro-news engine here.
 */

export interface PolicySignal {
  label: string;
  severity: "info" | "warning" | "critical";
  detail: string;
}

export async function runPolicyEngine(): Promise<PolicySignal[]> {
  // Phase 2+: evaluate spending rules, savings targets, liability thresholds.
  return [];
}

export interface MacroSignal {
  series: string;
  value: number;
  asOf: string;
  summary: string;
}

export async function fetchMacroSignals(): Promise<MacroSignal[]> {
  // Phase 2+: pull from FRED, BLS, or similar data sources.
  return [];
}
