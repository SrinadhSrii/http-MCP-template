import { z } from "zod";
import { Tool, ToolResponse } from "../types.js";

// Schema - use coerce.number to handle JSON-RPC string inputs
export const calculatorSubtractSchema = z.object({
  a: z.coerce.number(),
  b: z.coerce.number(),
});

// Handler
export function handleCalculatorSubtract(args: unknown): ToolResponse {
  const parsed = calculatorSubtractSchema.safeParse(args);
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
      operation: "subtract",
      a,
      b,
      result: a - b,
    },
  };
}

// Tool definition
export const calculatorSubtractTool: Tool = {
  name: "calculator_subtract",
  description: "Subtract second number from first number",
  inputSchema: calculatorSubtractSchema,
};
