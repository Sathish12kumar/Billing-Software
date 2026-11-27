import { Prisma } from "@prisma/client";
import { Request, Response } from "express";

export const PrismaErrorHandler = (
  error: unknown,
  req: Request,
  res: Response,
  //   next: NextFunction,
) => {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    // Duplicate value
    if (error.code === "P2002") {
      return res.status(400).json({
        Result: null,
        StatusResult: {
          Code: 400,
          Description: "Duplicate value found",
          DuplicateFields: error.meta?.target,
        },
      });
    }

    // Foreign key constraint failed
    else if (error.code === "P2003") {
      return res.status(400).json({
        Result: null,
        StatusResult: {
          Code: 400,
          Description: "Invalid foreign key reference",
        },
      });
    }

    // Record not found
    else if (error.code === "P2025") {
      return res.status(404).json({
        Result: null,
        StatusResult: {
          Code: 404,
          Description: "Record not found",
        },
      });
    }

    // Null constraint violation
    else if (error.code === "P2011") {
      return res.status(400).json({
        Result: null,
        StatusResult: {
          Code: 400,
          Description: "Required field cannot be null",
        },
      });
    }

    // Required field missing
    else if (error.code === "P2012") {
      return res.status(400).json({
        Result: null,
        StatusResult: {
          Code: 400,
          Description: "Required field is missing",
        },
      });
    }

    // Value too long
    else if (error.code === "P2000") {
      return res.status(400).json({
        Result: null,
        StatusResult: {
          Code: 400,
          Description: "Input value is too long",
        },
      });
    }

    // Database connection pool timeout
    else if (error.code === "P2024") {
      return res.status(503).json({
        Result: null,
        StatusResult: {
          Code: 503,
          Description: "Database connection timeout",
        },
      });
    }
  }

  // Other unexpected errors
  return res.status(500).json({
    Result: null,
    StatusResult: {
      Code: 500,
      Description:
        error instanceof Error ? error.message : "Internal server error",
    },
  });
};
