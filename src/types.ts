import { z } from "zod";

export interface ToolResponse {
  success: boolean;
  data?: unknown;
  error?: {
    code: string;
    message: string;
  };
}

export interface Tool {
  name: string;
  description: string;
  inputSchema: z.ZodType;
}

export interface ToolHandler {
  handle(args: unknown): ToolResponse;
  schema: z.ZodType;
}
