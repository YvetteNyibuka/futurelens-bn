import { Request, Response, NextFunction } from "express";

interface HttpError extends Error {
  status?: number;
}

const errorHandler = (
  err: HttpError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const status = err.status || 500;
  const message = err.message || "Internal Server Error";
  console.error(err);
  res.status(status).json({
    success: false,
    error: message,
  });
};

export default errorHandler;
