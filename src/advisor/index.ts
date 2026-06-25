/**
 * Advisor stubs - Phase 1.
 * Phase 2+: implement the Persona Layer and conversational agent here.
 * All output from the advisor is narrative only. No displayed numbers.
 */

export interface AdvisorResponse {
  text: string;
  configured: boolean;
}

export async function ask(_question: string): Promise<AdvisorResponse> {
  // Phase 2+: compose context from the Policy Engine and macro signals,
  // then route through /src/gateway to produce a narrative response.
  return {
    configured: false,
    text: "Advisor is not yet configured. Implement in Phase 2.",
  };
}
