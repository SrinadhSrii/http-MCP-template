import express from "express";

import { Server } from "@modelcontextprotocol/sdk/server";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp";

import { logger } from "./logger.js";
import { tools, toolHandlers } from "./tools/index.js";
import { healthHandler } from "./health.js";

const app = express();

const PORT = parseInt(process.env.PORT || "3080", 10);

// Middleware
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});
// app.use((req: express.Request & { id?: string }, res, next) => {
//   req.id = crypto.randomUUID();
//   res.setHeader("X-Request-ID", req.id);
//   next();
// });

// Health check
app.get("/health", healthHandler);

// MCP POST endpoint
app.post("/mcp", async (req, res) => {
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
  });
  const server = createServer();
  await server.connect(transport);
  await transport.handleRequest(req, res);
});

// MCP GET endpoint
app.get("/mcp", async (req, res) => {
  const transport = new StreamableHTTPServerTransport({});
  const server = createServer();
  await server.connect(transport);
  await transport.handleRequest(req, res);
});

// Start server
const server = app.listen(PORT, () => {
  logger.info(`MCP running at http://localhost:${PORT}/mcp`);
});

// Graceful shutdown
const shutdown = (signal: string) => {
  logger.info(`${signal} received, shutting down gracefully`);
  server.close(() => {
    logger.info("Server closed");
    process.exit(0);
  });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

// MCP Server factory
function createServer() {
  const server = new Server(
    { name: "test-mcp", version: "1.0.0" },
    { capabilities: { tools: {} } }
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools,
  }));

  server.setRequestHandler(CallToolRequestSchema, async (req) => {
    const { name, arguments: args } = req.params;
    const handler = toolHandlers[name as keyof typeof toolHandlers];

    if (!handler) {
      throw new Error(`Unknown tool: ${name}`);
    }

    const result = await handler(args);
    return {
      content: [{ type: "text", text: JSON.stringify(result) }],
    };
  });

  return server;
}
