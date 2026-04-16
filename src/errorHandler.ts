import { Request, Response, NextFunction } from "express";
import { logger } from "./logger.js";

type RequestWithId = Request & { id?: string };

export const errorHandler = (
  err: Error,
  req: RequestWithId,
  res: Response,
  next: NextFunction
) => {
  logger.error({ err, reqId: req.id }, "Unhandled error");
  res.status(500).json({ error: "Internal server error" });
};
