import { StreamEvent } from "./stream-events.js";
import type { LLMRequest, LLMResponse } from "./types.js";

export interface LLMClient {
  complete(request: LLMRequest, signal?: AbortSignal): Promise<LLMResponse>;

  stream: (
    request: LLMRequest,
    signal?: AbortSignal
  ) => AsyncIterable<StreamEvent>;
}
