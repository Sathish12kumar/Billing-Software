import { Request, Response } from "express";
import {
  CreateCustomerService,
  DeleteCustomerService,
  GetCustomerByIdService,
  GetCustomerService,
  UpdateCustomerService,
} from "../service/CustomerService.js";
import { PrismaErrorHandler } from "../service/ErrorHandler.js";

export const GetCustomerController = async (req: Request, res: Response) => {
  try {
    const result = await GetCustomerService();
    return res.status(200).json({
      Result: result,
      TotalCount: result.length,
      StatusResult: { Code: 200, Description: "Success" },
    });
  } catch (error) {
    return PrismaErrorHandler(error, req, res);
  }
};

export const GetCustomerByIdController = async (
  req: Request,
  res: Response,
) => {
  try {
    const id = Number(req.params.id || req.query.id);
    const result = await GetCustomerByIdService(id);
    if (!result) {
      return res.status(404).json({
        Result: null,
        StatusResult: { Code: 404, Description: "Customer not found" },
      });
    }
    return res.status(200).json({
      Result: result,
      StatusResult: { Code: 200, Description: "Success" },
    });
  } catch (error) {
    return PrismaErrorHandler(error, req, res);
  }
};

export const CreateCustomerController = async (
  req: Request,
  res: Response,
) => {
  try {
    const result = await CreateCustomerService(req.body);
    return res.status(201).json({
      Result: result,
      StatusResult: {
        Code: 201,
        Description: "Customer created successfully",
      },
    });
  } catch (error) {
    return PrismaErrorHandler(error, req, res);
  }
};

export const UpdateCustomerController = async (
  req: Request,
  res: Response,
) => {
  try {
    const id = Number(req.params.id || req.query.id);
    const result = await UpdateCustomerService(id, req.body);
    return res.status(200).json({
      Result: result,
      StatusResult: {
        Code: 200,
        Description: "Customer updated successfully",
      },
    });
  } catch (error) {
    return PrismaErrorHandler(error, req, res);
  }
};

export const DeleteCustomerController = async (
  req: Request,
  res: Response,
) => {
  try {
    const id = Number(req.params.id || req.query.id);
    const result = await DeleteCustomerService(id);
    return res.status(200).json({
      Result: result,
      StatusResult: {
        Code: 200,
        Description: "Customer deleted successfully",
      },
    });
  } catch (error) {
    return PrismaErrorHandler(error, req, res);
  }
};
