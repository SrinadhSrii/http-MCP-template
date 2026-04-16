import { z } from "zod";
import { Tool, ToolResponse } from "../types.js";

// Schema
export const unsplashRandomImageSchema = z.object({
  query: z.string().optional(),
  width: z.coerce.number().optional().default(800),
  height: z.coerce.number().optional().default(600),
});

// Handler
export async function handleUnsplashRandomImage(args: unknown): Promise<ToolResponse> {
  const parsed = unsplashRandomImageSchema.safeParse(args);
  if (!parsed.success) {
    return {
      success: false,
      error: { code: "VALIDATION_ERROR", message: parsed.error.message },
    };
  }

  const { query, width, height } = parsed.data;

  try {
    // Build image URL
    // Using Lorem Picsum (https://picsum.photos) as a free alternative
    const seed = query ? encodeURIComponent(query) : Math.random().toString(36).substring(7);
    const imageUrl = `https://picsum.photos/seed/${seed}/${width}/${height}`;

    // Make request to get final URL after redirects
    const response = await fetch(imageUrl, { method: "HEAD", redirect: "follow" });

    return {
      success: true,
      data: {
        source: "Lorem Picsum",
        query: query || "random",
        seed,
        imageUrl: response.url,
        dimensions: {
          width,
          height,
        },
        downloadUrl: imageUrl + "?download=true",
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
export const unsplashRandomImageTool: Tool = {
  name: "unsplash_random_image",
  description: "Get a random image. Uses Lorem Picsum as the source. Optionally filter by search query and specify dimensions.",
  inputSchema: unsplashRandomImageSchema,
};
