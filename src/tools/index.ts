import { Tool } from "../types.js";
import { calculatorAddTool, handleCalculatorAdd } from "./calculator_add.js";
import { calculatorSubtractTool, handleCalculatorSubtract } from "./calculator_subtract.js";
import { jsonPlaceholderPostsTool, handleJsonPlaceholderPosts } from "./jsonplaceholder_posts.js";
import { unsplashRandomImageTool, handleUnsplashRandomImage } from "./unsplash_random_image.js";

export const tools: Tool[] = [
  calculatorAddTool,
  calculatorSubtractTool,
  jsonPlaceholderPostsTool,
  unsplashRandomImageTool,
];

export const toolHandlers = {
  calculator_add: handleCalculatorAdd,
  calculator_subtract: handleCalculatorSubtract,
  jsonplaceholder_posts: handleJsonPlaceholderPosts,
  unsplash_random_image: handleUnsplashRandomImage,
} as const;
