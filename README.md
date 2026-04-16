# MCP HTTP Streamable Server

A production-ready, template-ready MCP (Model Context Protocol) server using HTTP Streamable transport. Clone this repo and start building your MCP tools without setting up everything from scratch.

## Features

- **HTTP Streamable Transport** - Uses `@modelcontextprotocol/sdk` with StreamableHTTPServerTransport
- **Structured Logging** - Pino logger for production-grade logging
- **Zod Validation** - All tool inputs validated with Zod schemas
- **Structured Responses** - Consistent `{ success, data, error }` response format
- **Graceful Shutdown** - Handles SIGTERM/SIGINT properly
- **Error Handling** - Global error middleware with consistent error responses
- **Health Check** - `GET /health` endpoint for monitoring
- **Scalable Architecture** - Each tool in its own file, easy to extend

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Port (Optional)

By default, the server runs on port `3080`. To change it:

**Option A: Environment Variable**

```bash
PORT=3000 npm start
```

**Option B: Create `.env` file**

```bash
echo PORT=3000 > .env
```

### 3. Run the Server

**Development (with auto-reload)**

```bash
npm run dev
```

**Production (build first)**

```bash
npm run build
npm start
```

## Example Tools (Delete These and Create Your Own)

The following tools come bundled as examples. Feel free to delete them and build your own.

| Tool                    | Description                                                        |
| ----------------------- | ------------------------------------------------------------------ |
| `test_echo`             | Echo message back (simple test tool)                               |
| `calculator_add`        | Add two numbers (demonstrates sync tool)                           |
| `calculator_subtract`   | Subtract two numbers                                               |
| `jsonplaceholder_posts` | Fetch posts from JSONPlaceholder API (demonstrates async API call) |
| `unsplash_random_image` | Get a random image from Lorem Picsum (demonstrates image API)      |

## Architecture

```
src/
├── index.ts           # Entry point, Express app, MCP endpoints
├── logger.ts          # Pino logger setup
├── types.ts           # TypeScript interfaces (ToolResponse, Tool)
├── errorHandler.ts    # Global error handling middleware
├── health.ts          # Health check handler
└── tools/
    ├── index.ts       # Tool registry (import all tools here)
    ├── test_echo.ts       # Example: Simple sync tool
    ├── calculator_add.ts  # Example: Simple math tool
    ├── calculator_subtract.ts
    ├── jsonplaceholder_posts.ts  # Example: API call tool
    └── unsplash_random_image.ts  # Example: Image API tool
```

---

## Adding a New Tool (Detailed Guide)

This section explains how to add a new tool to the MCP server. Follow these steps carefully.

### Step 1: Create the Tool File

Create a new file in `src/tools/` directory. The filename should match your tool name.

**Example: `src/tools/my_awesome_tool.ts`**

Every tool file must export three things:

1. **Schema** - Zod validation schema for input parameters
2. **Handler** - Function that processes the tool request
3. **Tool Definition** - Metadata about the tool for MCP registry

```typescript
import { z } from "zod";
import { Tool, ToolResponse } from "../types.js";

// ============================================
// 1. SCHEMA - Define input validation
// ============================================
// Use Zod to validate incoming parameters.
// Use z.coerce.number() for numbers (JSON-RPC passes strings).
// Use z.string(), z.boolean(), z.array(), etc. as needed.

export const myAwesomeToolSchema = z.object({
  // Required string parameter
  name: z.string(),

  // Optional number parameter with default
  count: z.coerce.number().optional().default(10),

  // Enum/choice parameter
  format: z.enum(["json", "xml", "csv"]).optional().default("json"),

  // Boolean parameter
  verbose: z.boolean().optional().default(false),
});

// TypeScript type inferred from schema (optional but recommended)
type MyAwesomeToolInput = z.infer<typeof myAwesomeToolSchema>;

// ============================================
// 2. HANDLER - Process the request
// ============================================
// Handler receives parsed/validated input.
// Return ToolResponse with success=true and data, OR success=false and error.
// Mark as async if you need to await (e.g., API calls, file ops).

export async function handleMyAwesomeTool(
  args: unknown,
): Promise<ToolResponse> {
  // First, validate input against schema
  const parsed = myAwesomeToolSchema.safeParse(args);

  // If validation fails, return error response
  if (!parsed.success) {
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: parsed.error.message,
      },
    };
  }

  // Validation passed, extract validated data
  const { name, count, format, verbose } = parsed.data;

  // Your tool logic here
  // Examples: API calls, file operations, calculations, etc.

  try {
    // Example: doing something async
    const result = {
      message: `Hello, ${name}!`,
      count,
      format,
      verbose,
      timestamp: new Date().toISOString(),
    };

    // Return success with data
    return {
      success: true,
      data: result,
    };
  } catch (error) {
    // Return error on failure
    return {
      success: false,
      error: {
        code: "TOOL_ERROR",
        message: error instanceof Error ? error.message : "Unknown error",
      },
    };
  }
}

// ============================================
// 3. TOOL DEFINITION - Metadata for MCP
// ============================================
// This tells MCP what this tool is and what parameters it accepts.

export const myAwesomeTool: Tool = {
  name: "my_awesome_tool", // Must match the key in toolHandlers
  description: "A description of what this tool does", // Shown to AI
  inputSchema: myAwesomeToolSchema, // The Zod schema from above
};
```

### Step 2: Register the Tool

Open `src/tools/index.ts` and add your new tool:

```typescript
import { Tool } from "../types.js";

// Import your new tool
import { myAwesomeTool, handleMyAwesomeTool } from "./my_awesome_tool.js";
// Keep existing imports
import { testEchoTool, handleTestEcho } from "./test_echo.js";
import { calculatorAddTool, handleCalculatorAdd } from "./calculator_add.js";

// ... other imports

export const tools: Tool[] = [
  // Add your tool to this array
  testEchoTool,
  calculatorAddTool,
  // ... other tools
  myAwesomeTool, // <-- Add here
];

export const toolHandlers = {
  // Add handler mapping: "tool_name": handlerFunction
  test_echo: handleTestEcho,
  calculator_add: handleCalculatorAdd,
  // ... other handlers
  my_awesome_tool: handleMyAwesomeTool, // <-- Add here (key must match tool name)
} as const;
```

### Step 3: Rebuild and Restart

```bash
npm run build
npm start
```

### Quick Reference: Zod Schema Types

| Zod Type              | Description                                         |
| --------------------- | --------------------------------------------------- |
| `z.string()`          | String input                                        |
| `z.number()`          | Number input (use `z.coerce.number()` for JSON-RPC) |
| `z.boolean()`         | Boolean input                                       |
| `z.enum(["a", "b"])`  | One of predefined values                            |
| `z.array(z.string())` | Array of strings                                    |
| `z.object({...})`     | Nested object                                       |
| `.optional()`         | Parameter not required                              |
| `.default(value)`     | Default value if not provided                       |

### Quick Reference: Error Codes

Use descriptive error codes:

| Code               | When to Use                      |
| ------------------ | -------------------------------- |
| `VALIDATION_ERROR` | Input fails Zod validation       |
| `API_ERROR`        | External API call failed         |
| `NETWORK_ERROR`    | Network connectivity issues      |
| `TOOL_ERROR`       | Generic tool execution failure   |
| `NOT_FOUND`        | Resource not found               |
| `UNAUTHORIZED`     | Authentication/permission issues |

---

## Configuring in Claude Code

### Option 1: Claude CLI (Recommended for Global)

Add MCP server globally to your user config:

```bash
claude mcp add --transport http http-mcp-server --url http://localhost:3080/mcp --scope user
```

Add to a specific project (local):

```bash
claude mcp add --transport http http-mcp-server --url http://localhost:3080/mcp --scope project
```

### Option 2: MCP Config File

Create `.claude/mcp.json` in project root:

```json
{
  "mcpServers": {
    "sdk-server": {
      "transport": "http",
      "url": "http://localhost:3080/mcp"
    }
  }
}
```

Or in `.claude.json`:

```json
{
  "mcpServers": {
    "sdk-server": {
      "type": "http",
      "url": "http://localhost:3080/mcp"
    }
  }
}
```

### Option 3: Claude Code Desktop

1. Open Claude Code Desktop
2. Go to Settings > MCP
3. Click "Add MCP Server"
4. Name: `sdk-server`
5. URL: `http://localhost:3080/mcp`

---

## API Endpoints

| Method | Path      | Description                                               |
| ------ | --------- | --------------------------------------------------------- |
| GET    | `/health` | Health check - returns `{ status: "healthy", timestamp }` |
| POST   | `/mcp`    | MCP endpoint with session support                         |
| GET    | `/mcp`    | MCP endpoint stateless                                    |

## Response Format

All tool responses follow this structure:

**Success Response**

```json
{
  "success": true,
  "data": {
    "operation": "add",
    "a": 10,
    "b": 5,
    "result": 15
  }
}
```

**Error Response**

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input: expected number, received string"
  }
}
```

## Environment Variables

| Variable | Default | Description |
| -------- | ------- | ----------- |
| `PORT`   | `3080`  | Server port |

## Scripts

| Command         | Description                         |
| --------------- | ----------------------------------- |
| `npm run dev`   | Run in development with auto-reload |
| `npm run build` | Build for production                |
| `npm start`     | Run production build                |

## Dependencies

- **express** - HTTP server
- **@modelcontextprotocol/sdk** - MCP protocol implementation
- **pino** - Structured logging
- **zod** - Schema validation

## License

ISC
