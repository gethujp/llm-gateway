import type { LLMClient } from "./LLMClient.js";
import { StreamEvent } from "./stream-events.js";
import type { LLMRequest, LLMResponse } from "./types.js";

export function createLocalLLMClient(): LLMClient {
  async function complete(
    request: LLMRequest,
    signal?: AbortSignal
  ): Promise<LLMResponse> {
    const res = await fetch("http://localhost:11434/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      signal,
      body: JSON.stringify({
        model: "phi3:mini",
        messages: request.messages,
        stream: false,
      }),
    });

    if (!res.ok) {
      throw new Error(`Local LLM error: ${res.status}`);
    }

    const data = await res.json();

    return {
      id: crypto.randomUUID(),
      model: "phi3:mini",
      message: {
        role: "assistant",
        content: data.message?.content ?? "",
      },
    };
  }

  async function* stream(
    request: LLMRequest,
    signal?: AbortSignal
  ): AsyncIterable<StreamEvent> {
    try {
      yield { type: "status", status: "loading_model" };

      const prompt = request.messages
        .map((m) => `${m.role}: ${m.content}`)
        .join("\n");

      console.log("2. Fetching from Ollama...");
      const res = await fetch("http://127.0.0.1:11434/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal,
        body: JSON.stringify({
          model: "phi3:mini",
          prompt,
          stream: true,
        }),
      });
      console.log("3. Fetch status:", res.status);

      if (!res.ok) {
        // If Ollama is overwhelmed or the model isn't found
        yield { type: "error", message: `Ollama HTTP Error: ${res.status}` };
        return;
      }
      if (!res.body) throw new Error("No response body");

      yield { type: "status", status: "model_ready" };
      console.log("4. Model ready, reading body...");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        // stream: true ensures the decoder handles multi-byte chars correctly
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n");
        // Pop the last element: if the line is incomplete, it stays in buffer
        // if the chunk ended in \n, buffer becomes empty string.
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const json = JSON.parse(line);
            if (json.response) {
              yield { type: "token", value: json.response };
            }
          } catch (e) {
            console.error("Malformed JSON line:", line);
          }
        }
      }

      yield { type: "done" };
    } catch (err: any) {
      console.error("5. Caught error in generator:", err);
      // Check if it's a real error or just a user disconnect
      if (err.name === "AbortError") return;

      yield { type: "error", message: `FETCH_FAILED: ${err.message}` };
    }
  }

  return {
    complete,
    stream,
  };
}
