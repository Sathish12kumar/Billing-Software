import { Request, Response } from "express";
import { PrismaErrorHandler } from "../service/ErrorHandler.js";
import {
  AddProductService,
  DeleteProductService,
  GetProductByIdService,
  GetProductService,
  UpdateProductService,
} from "../service/ProductService.js";
import { ProductCommandParameter } from "../DTO/CommandParameters.js";

export const GetProductController = async (req: Request, res: Response) => {
  try {
    if (req.query.id) {
      const result = await GetProductByIdService(Number(req.query.id));
      return res.status(200).json({
        Result: result,
        TotalCount: result.length,
        StatusResult: { Code: 200, Description: "Success" },
      });
    }
    const result = await GetProductService();
    res.status(200).json({
      Result: result,
      TotalCount: result.length,
      StatusResult: { Code: 200, Description: "Success" },
    });
  } catch (error) {
    PrismaErrorHandler(error, req, res);
  }
};

export const AddProductController = async (req: Request, res: Response) => {
  try {
    const param: ProductCommandParameter = req.body;
    const result = await AddProductService(param);
    res.status(200).json({
      Result: result.id,
      //   TotalCount: result,
      StatusResult: { Code: 200, Description: "Success" },
    });
  } catch (error) {
    PrismaErrorHandler(error, req, res);
  }
};

export const UpdateProductController = async (req: Request, res: Response) => {
  try {
    const id = Number(req.query.id);
    const param: ProductCommandParameter = req.body;
    await UpdateProductService(id, param);
    res.status(200).json({
      Result: null,
      //   TotalCount: result,
      StatusResult: { Code: 200, Description: "Success" },
    });
  } catch (error) {
    PrismaErrorHandler(error, req, res);
  }
};

export const DeleteProductController = async (req: Request, res: Response) => {
  try {
    const id = Number(req.query.id);
    await DeleteProductService(id);
    res.status(200).json({
      Result: null,
      //   TotalCount: result,
      StatusResult: { Code: 200, Description: "Success" },
    });
  } catch (error) {
    PrismaErrorHandler(error, req, res);
  }
};
