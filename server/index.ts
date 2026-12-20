import http from "http";
import app from "./app";
import { config } from "./config";

const server = http.createServer(app);

server.listen(config.port, () => {
  console.log(`Mentr API running on http://localhost:${config.port}`);
});
