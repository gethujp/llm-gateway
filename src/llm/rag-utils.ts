// src/llm/rag-utils.ts
export async function getEmbedding(text: string): Promise<number[]> {
    const res = await fetch("http://127.0.0.1:11434/api/embeddings", {
      method: "POST",
      body: JSON.stringify({
        model: "phi3:mini", // Or "nomic-embed-text" if you have it
        prompt: text,
      }),
    });
    const json = await res.json();
    return json.embedding;
  }
  
  // Simple cosine similarity to find the best match
  export function cosineSimilarity(a: number[], b: number[]) {
    const dotProduct = a.reduce((sum, _, i) => sum + a[i] * b[i], 0);
    const magnitudeA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
    const magnitudeB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
    return dotProduct / (magnitudeA * magnitudeB);
  }