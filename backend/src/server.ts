import { createServer } from "http";

import { env } from "./config/env.js";
import { app } from "./app.js";
import { applyRealtime } from "./socket/realtime.js";
import { logger } from "./lib/logger.js";

const server = createServer(app);

applyRealtime(server);

server.listen(env.PORT, () => {
  logger.info({ port: env.PORT }, "API server ready");
});
