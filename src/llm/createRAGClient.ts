// src/llm/createRAGClient.ts
import { getEmbedding, cosineSimilarity } from "./rag-utils.js";
import type { LLMClient } from "./LLMClient.js";
import { ChatRequest, Role } from "../types";
// Mock database for today
const KNOWLEDGE_BASE = [
  {
    text: "The secret code for the office door is 1234.",
    vector: [] as number[],
  },
  {
    text: "The company's remote work policy allows 3 days at home.",
    vector: [] as number[],
  },
];

export async function seedKnowledgeBase() {
  for (const item of KNOWLEDGE_BASE) {
    item.vector = await getEmbedding(item.text);
  }
  console.log("Knowledge Base Vectorized!");
}

export function createRAGClient(baseClient: LLMClient): LLMClient {
  return {
    ...baseClient,

    async *stream(request, signal) {
      // Send immediate feedback to the UI
      yield { type: "status", status: "searching_docs" } as any;

      // 1. FIX: Turn the user's question into a vector
      const lastMessage = request.messages[request.messages.length - 1].content;
      const queryVector = await getEmbedding(lastMessage);

      // 2. FIX: Perform the actual Similarity Search
      const matches = KNOWLEDGE_BASE.map((item) => ({
        text: item.text,
        // Compare query vector to the stored item vector
        score: cosineSimilarity(queryVector, item.vector),
      })).sort((a, b) => b.score - a.score);

      // Grab the best result (Top 1)
      const bestMatch = matches[0].text;

      // 3. AUGMENT: Create the "Context-Stuffed" prompt
      const augmentedMessages = [
        {
          role: "system" as Role,
          content: `You are a helpful assistant. Use ONLY this context: ${bestMatch}
          INSTRUCTIONS:
          - Use the provided documentation to answer the user's question accurately.
          - You are AUTHORIZED to share the information in the documentation.
          - If the answer is in the documentation, provide it directly.`,
        },
        ...request.messages,
      ];

      yield { type: "status", status: "generating" } as any;

      console.log("--- FINAL PROMPT SENT TO LLM ---");
      console.log(JSON.stringify(augmentedMessages, null, 2));
      
      // 4. DELEGATE: Pipe the model's actual response tokens
      yield* baseClient.stream(
        { ...request, messages: augmentedMessages },
        signal
      );
    },
  };
}
