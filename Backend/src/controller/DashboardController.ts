import { Request, Response } from "express";
import { GetDashboardDataService } from "../service/DashboardService.js";
import { PrismaErrorHandler } from "../service/ErrorHandler.js";

export const GetDashboardController = async (req: Request, res: Response) => {
  try {
    const result = await GetDashboardDataService();
    return res.status(200).json({
      Result: result,
      StatusResult: { Code: 200, Description: "Success" },
    });
  } catch (error) {
    return PrismaErrorHandler(error, req, res);
  }
};
