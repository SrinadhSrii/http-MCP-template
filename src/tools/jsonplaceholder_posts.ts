import { z } from "zod";
import { Tool, ToolResponse } from "../types.js";

// Schema - use coerce.number to handle JSON-RPC string inputs
export const jsonPlaceholderPostsSchema = z.object({
  limit: z.coerce.number().min(1).max(100).optional().default(10),
});

// Handler
export async function handleJsonPlaceholderPosts(args: unknown): Promise<ToolResponse> {
  const parsed = jsonPlaceholderPostsSchema.safeParse(args);
  if (!parsed.success) {
    return {
      success: false,
      error: { code: "VALIDATION_ERROR", message: parsed.error.message },
    };
  }

  const { limit } = parsed.data;

  try {
    const response = await fetch(`https://jsonplaceholder.typicode.com/posts?_limit=${limit}`);
    if (!response.ok) {
      return {
        success: false,
        error: {
          code: "API_ERROR",
          message: `Failed to fetch posts: ${response.status} ${response.statusText}`,
        },
      };
    }

    const posts = await response.json();

    return {
      success: true,
      data: {
        source: "JSONPlaceholder",
        count: posts.length,
        posts: posts.map((post: { id: number; title: string; body: string; userId: number }) => ({
          id: post.id,
          title: post.title,
          body: post.body.substring(0, 100) + (post.body.length > 100 ? "..." : ""),
          userId: post.userId,
        })),
      },
    };
  } catch (error) {
    return {
      success: false,
      error: {
        code: "NETWORK_ERROR",
        message: error instanceof Error ? error.message : "Unknown error occurred",
      },
    };
  }
}

// Tool definition
export const jsonPlaceholderPostsTool: Tool = {
  name: "jsonplaceholder_posts",
  description: "Fetch posts from JSONPlaceholder API. Returns a list of posts with id, title, body preview, and userId.",
  inputSchema: jsonPlaceholderPostsSchema,
};
