import { buildApp } from "./app.js";
import { seedKnowledgeBase } from "./llm/createRAGClient.js";

const app = buildApp();
bootstrap();
async function bootstrap() {
  try {
    await seedKnowledgeBase();
    const port = 3000;

    app.listen({ port }, (err, address) => {
      if (err) {
        app.log.error(err);
        process.exit(1);
      }

      console.log(`Server running at ${address}`);
    });
  } catch (err) {
    console.error("Failed to start app:", err);
    process.exit(1);
  }
}
