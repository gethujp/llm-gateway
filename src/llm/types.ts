import type { ChatMessage } from "../types.js";

export interface LLMRequest {
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
}

export interface LLMResponse {
  id: string;
  model: string;
  message: ChatMessage;

  // future-proofing (not used yet)
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  };
}
