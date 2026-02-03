import type { LLMClient } from "./LLMClient.js";
import type { LLMRequest, LLMResponse } from "./types.js";

export function createMockClient(): LLMClient {
  async function complete(
    request: LLMRequest,
    signal?: AbortSignal
  ): Promise<LLMResponse> {
    if (signal?.aborted) {
      throw new Error("Request aborted");
    }

    const lastUser = [...request.messages]
      .reverse()
      .find((m) => m.role === "user");

    const promptTokens = request.messages
      .map((m) => m.content.length)
      .reduce((a, b) => a + b, 0);

    const completionTokens = 20;

    // return {
    //   id: "mock_" + Date.now(),
    //   model: "mock",
    //   message: { ... },
    //   usage: {
    //     promptTokens,
    //     completionTokens,
    //     totalTokens: promptTokens + completionTokens,
    //   },
    // };

    return {
      id: "mock_" + Date.now(),
      model: "mock",
      message: {
        role: "assistant",
        content: lastUser ? `Echo: ${lastUser.content}` : "Mock model response",
      },
      usage: {
        promptTokens,
        completionTokens,
        totalTokens: promptTokens + completionTokens,
      },
    };
  }

  return {
    complete,
  };
}
