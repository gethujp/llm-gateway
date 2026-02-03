import { LLMClient } from "./LLMClient.js";
import type { LLMRequest, LLMResponse } from "./types.js";

export function createLLMService(client: LLMClient) {
  async function chat(
    request: LLMRequest,
    signal?: AbortSignal
  ): Promise<LLMResponse> {
    return client.complete(request, signal);
  }

  return {
    chat,
  };
}
