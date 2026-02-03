import { buildApp } from "./app.js";

const app = buildApp();

const port = 3000;

app.listen({ port }, (err, address) => {
  if (err) {
    app.log.error(err);
    process.exit(1);
  }

  console.log(`Server running at ${address}`);
});
