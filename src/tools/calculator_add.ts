import { z } from "zod";
import { Tool, ToolResponse } from "../types.js";

// Schema - use coerce.number to handle JSON-RPC string inputs
export const calculatorAddSchema = z.object({
  a: z.coerce.number(),
  b: z.coerce.number(),
});

// Handler
export function handleCalculatorAdd(args: unknown): ToolResponse {
  const parsed = calculatorAddSchema.safeParse(args);
  if (!parsed.success) {
    return {
      success: false,
      error: { code: "VALIDATION_ERROR", message: parsed.error.message },
    };
  }
  const { a, b } = parsed.data;
  return {
    success: true,
    data: {
      operation: "add",
      a,
      b,
      result: a + b,
    },
  };
}

// Tool definition
export const calculatorAddTool: Tool = {
  name: "calculator_add",
  description: "Add two numbers together",
  inputSchema: calculatorAddSchema,
};
