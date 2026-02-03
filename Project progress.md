# LLM Gateway Project

## Project Goal
Build a functional, lightweight AI gateway in Node/TypeScript that allows:
- Streaming responses from local LLM models
- Clean, functional programming style (no classes)
- Fastify-based SSE API endpoints
- Future extensibility for local/cloud routing and RAG integration

The focus is **hands-on practical AI engineering**, with one hour per day sessions.

---

## Tech Stack
- Node.js v24.13.0
- TypeScript
- Fastify
- Local LLM (Ollama phi3:mini)
- SSE for streaming
- Functional programming style

---

## Folder Structure

project-root/
├─ llm/
│ ├─ client.ts # functional LLM client
│ └─ types.ts # StreamEvent, LLMRequest, LLMResponse
├─ server.ts # Fastify server & handlers
├─ package.json
├─ tsconfig.json
└─ project.md # project documentation

yaml
Copy code

---

## Progress So Far

### Day 1–2
- Initialized Node + TypeScript project
- Created `types.ts` for roles, messages, and request/response interfaces:
  ```ts
  export type Role = "system" | "user" | "assistant";

  export interface ChatMessage { role: Role; content: string; }
  export interface ChatRequest { messages: ChatMessage[]; temperature?: number; maxTokens?: number; }
  export interface ChatResponse { id: string; model: string; message: ChatMessage; }
Built a mock LLM client to simulate responses

Functional programming patterns implemented

Day 3
Integrated Fastify for the HTTP API

Converted LLM client to fully functional style

Implemented streaming support from local LLM (phi3:mini)

Added StreamEvent contract for structured streaming:

ts
Copy code
export type StreamEvent =
  | { type: "status"; status: "loading_model" | "model_ready" }
  | { type: "token"; value: string }
  | { type: "done" }
  | { type: "error"; message: string };
Implemented SSE handler in Fastify:

Headers sent once

Abort handling on client disconnect

Proper lifecycle: loading_model → model_ready → token → done

Debugged fetch / streaming issues:

Node fetch, IPv4, connection headers, cold model start

Confirmed streaming works perfectly with local Ollama model

Current Status
✅ Fastify server running

✅ /chat/stream endpoint streaming tokens via SSE

✅ LLM client functional + emits structured events

✅ AbortSignal support implemented

✅ Cold-start delays understood (6s for first response)

✅ Functional, no classes, minimal boilerplate

✅ Logs and debug-ready

Next Steps
1. Model Router (local → cloud fallback)
Detect if local model is unavailable or slow

Fall back to OpenAI or another cloud model

Maintain StreamEvent protocol

2. Context Window Management
Keep track of message history

Prune or summarize when context exceeds model limits

3. RAG (Retrieval-Augmented Generation)
Integrate local knowledge base

Inject relevant documents into prompt

4. Evaluation & Regression Testing
Unit tests for streaming events

Regression tests for consistency between mock and real LLM

Measure latency, token accuracy, and event integrity

5. UX Improvements
Warm-up local model on server start

Optional SSE “loading_model” event for clients

Error handling for network or model failures

Tips & Lessons Learned
Always flush headers once for SSE, never twice

Node fetch will hang if server delays headers (cold model)

Explicit StreamEvent contract simplifies UI integration

Functional programming keeps LLM client clean and testable

Debugging streaming LLMs is mostly network + protocol issues, not code logic