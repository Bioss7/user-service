import { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/apiError";

export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (error instanceof ApiError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
      errors: error.errors,
      stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
    });
    return;
  }

  console.error("Unexpected error:", error);

  res.status(500).json({
    success: false,
    message: "Internal server error",
    stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
  });
};

export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
};
