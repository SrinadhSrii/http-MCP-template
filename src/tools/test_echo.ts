import { z } from "zod";
import { Tool, ToolResponse } from "../types.js";

// Schema
export const testEchoSchema = z.object({
  message: z.string(),
});

// Handler
export function handleTestEcho(args: unknown): ToolResponse {
  const parsed = testEchoSchema.safeParse(args);
  if (!parsed.success) {
    return {
      success: false,
      error: { code: "VALIDATION_ERROR", message: parsed.error.message },
    };
  }
  return { success: true, data: { echo: parsed.data.message } };
}

// Tool definition for MCP registry
export const testEchoTool: Tool = {
  name: "test_echo",
  description: "Echo message",
  inputSchema: testEchoSchema,
};
