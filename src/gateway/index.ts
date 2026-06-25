/**
 * Model-agnostic LLM gateway.
 *
 * This is the ONLY place in the codebase where a model vendor SDK may be imported.
 * All other modules call complete() from this file.
 * Swapping models is a config change (GATEWAY_MODEL, GATEWAY_BASE_URL, GATEWAY_API_KEY).
 *
 * HARD RULE: LLMs narrate only. They never produce displayed numbers.
 * All financial figures shown in the UI come from database queries.
 */

import { getConfig } from "@/lib/config";

export interface GatewayMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface GatewayRequest {
  messages: GatewayMessage[];
  maxTokens?: number;
  temperature?: number;
}

export interface GatewayResult {
  text: string;
  configured: boolean;
}

/**
 * Send a completion request through the model-agnostic gateway.
 * Returns { configured: false, text: "..." } if no model is configured.
 * The caller must never use the returned text as a displayed number.
 */
export async function complete(request: GatewayRequest): Promise<GatewayResult> {
  const config = getConfig();

  if (!config.gatewayModel) {
    return {
      configured: false,
      text: "LLM gateway is not configured. Set GATEWAY_MODEL and GATEWAY_API_KEY in your environment to enable narrative commentary.",
    };
  }

  // Phase 2+: route to the configured model here.
  // Example pattern (do not import vendor SDKs at the top of this file):
  //
  // const { default: Anthropic } = await import("@anthropic-ai/sdk");
  // const client = new Anthropic({ apiKey: getSecret("GATEWAY_API_KEY") });
  // const response = await client.messages.create({ ... });
  //
  // For now, the gateway stub returns a placeholder so the interface is exercisable.

  return {
    configured: true,
    text: `[Gateway stub] Model "${config.gatewayModel}" is configured but Phase 1 does not wire live calls. Implement the provider route in src/gateway/index.ts Phase 2.`,
  };
}
