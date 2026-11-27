import { Request, Response } from "express";
import {
  CreateInvoiceService,
  DeleteInvoiceService,
  GetInvoiceByNumberService,
  GetInvoicesService,
  UpdateInvoiceService,
} from "../service/InvoiceService.js";
import { PrismaErrorHandler } from "../service/ErrorHandler.js";

export const CreateInvoiceController = async (req: Request, res: Response) => {
  try {
    const result = await CreateInvoiceService(req.body);
    return res.status(201).json({
      Result: result,
      StatusResult: { Code: 201, Description: "Invoice created successfully" },
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("Referenced")
    ) {
      return res.status(400).json({
        Result: null,
        StatusResult: { Code: 400, Description: error.message },
      });
    }
    return PrismaErrorHandler(error, req, res);
  }
};

export const GetInvoicesController = async (req: Request, res: Response) => {
  try {
    const result = await GetInvoicesService();
    return res.status(200).json({
      Result: result,
      TotalCount: result.length,
      StatusResult: { Code: 200, Description: "Success" },
    });
  } catch (error) {
    return PrismaErrorHandler(error, req, res);
  }
};

export const GetInvoiceByNumberController = async (
  req: Request,
  res: Response,
) => {
  try {
    const invoiceNumber = String(req.params.invoiceNumber || req.query.invoiceNumber || "");
    const result = await GetInvoiceByNumberService(invoiceNumber);
    if (!result) {
      return res.status(404).json({
        Result: null,
        StatusResult: { Code: 404, Description: "Invoice not found" },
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

export const UpdateInvoiceController = async (req: Request, res: Response) => {
  try {
    const invoiceNumber = String(req.params.invoiceNumber || req.query.invoiceNumber || "");
    const result = await UpdateInvoiceService(invoiceNumber, req.body);
    return res.status(200).json({
      Result: result,
      StatusResult: { Code: 200, Description: "Invoice updated successfully" },
    });
  } catch (error) {
    return PrismaErrorHandler(error, req, res);
  }
};

export const DeleteInvoiceController = async (req: Request, res: Response) => {
  try {
    const invoiceNumber = String(req.params.invoiceNumber || req.query.invoiceNumber || "");
    const result = await DeleteInvoiceService(invoiceNumber);
    return res.status(200).json({
      Result: result,
      StatusResult: { Code: 200, Description: "Invoice deleted successfully" },
    });
  } catch (error) {
    return PrismaErrorHandler(error, req, res);
  }
};
