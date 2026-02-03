export type StreamEvent =
  | { type: "status"; status: "loading_model" | "model_ready" }
  | { type: "token"; value: string }
  | { type: "done" }
  | { type: "error"; message: string };
