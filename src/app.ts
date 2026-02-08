import fastify from "fastify";
import { Readable } from "node:stream";

import { createLLMService } from "./llm/createLLMService.js";

import type { ChatRequest, ChatResponse } from "./types.js";
import { randomUUID } from "node:crypto";
import { createLocalLLMClient } from "./llm/createLocalLLMClient.js";
import { createRAGClient } from "./llm/createRAGClient.js";

export function buildApp() {
  const app = fastify({ logger: true });

  const llmClient = createLocalLLMClient();

  const ragClient = createRAGClient(llmClient);

  const llmService = createLLMService(ragClient);

  app.addHook("onRequest", async (request) => {
    request.requestId = randomUUID();
  });

  app.get("/health", async () => {
    return { status: "ok" };
  });

  app.post<{ Body: ChatRequest }>("/chat", async (request, reply) => {
    const start = performance.now();

    const body = request.body;

    if (!body?.messages?.length) {
      reply.code(400);
      return { error: "messages required" };
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    try {
      const result = await llmService.chat(
        {
          messages: body.messages,
          temperature: body.temperature,
          maxTokens: body.maxTokens,
        },
        controller.signal
      );

      const response: ChatResponse = {
        id: result.id,
        model: result.model,
        message: result.message,
      };

      const durationMs = Math.round(performance.now() - start);
      request.log.info({
        requestId: request.requestId,
        model: result.model,
        durationMs,
      });

      return response;
    } catch (err) {
      request.log.error({
        requestId: request.requestId,
        error: err,
      });
      reply.code(500);
      return {
        error: {
          code: "LLM_ERROR",
          message: "Model execution failed",
          requestId: request.requestId,
        },
      };
    } finally {
      clearTimeout(timeout);
    }
  });

  app.post("/chat/stream", async (request, reply) => {
    const body = request.body as ChatRequest;

    // 1. Set headers
    reply.raw.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });

    // 2. Convert Generator to a Readable Stream
    const stream = Readable.from(
      (async function* () {
        try {
          // Use request.signal to propagate disconnects to Ollama
          const eventStream = ragClient.stream(body, request.signal);

          for await (const event of eventStream) {
            // ALWAYS yield a string
            yield `data: ${JSON.stringify(event)}\n\n`;
          }
        } catch (err: any) {
          if (err.name !== "AbortError") {
            yield `data: ${JSON.stringify({
              type: "error",
              message: err.message,
            })}\n\n`;
          }
        }
      })()
    );

    // 3. Pipe to the raw response
    return reply.send(stream);
  });

  return app;
}
