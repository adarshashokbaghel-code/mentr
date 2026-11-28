import http from "http";
import app from "./app";
import { config } from "./config";
import { attachLeetcodeArenaWs } from "./leetcode-arena/ws";
import { warmSnapGradeOcr } from "./services/snap-grade-image";

warmSnapGradeOcr();

const server = http.createServer(app);
attachLeetcodeArenaWs(server);

server.listen(config.port, () => {
  console.log(`Mentr API running on http://localhost:${config.port}`);
  console.log(`LeetCode Arena WS on ws://localhost:${config.port}/ws/leetcode-arena`);
});
