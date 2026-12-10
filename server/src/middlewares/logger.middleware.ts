import { Logger } from "../utils/logger";
import { Request, Response, NextFunction } from "express";
import statusCodes from "http-status-codes"

export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    const logMessage = `${req.method} ${req.originalUrl} -> ${res.statusCode} ${duration}ms`;

    if (res.statusCode >= statusCodes.INTERNAL_SERVER_ERROR) {
      Logger.error(logMessage);
    } else if (res.statusCode >= statusCodes.BAD_REQUEST) {
      Logger.warn(logMessage);
    } else {
      Logger.info(logMessage);
    }
  });

  next();
};
