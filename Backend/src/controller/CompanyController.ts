import { Request, Response } from "express";
// import { CompanyResultDto } from "../resultDto/CommonResultDto.js";
import prisma from "../config/prisma.js";
import { CompanyDto } from "../DTO/CommonDto.js";
import {
  CommonserviceResultDto,
  CompanyResultDto,
} from "../resultDto/CommonResultDto.js";
import {
  AddCompanyService,
  DeleteCompanyService,
  GetCompanysByIdService,
  GetCompanyService,
  UpdateCompanyService,
} from "../service/CompanyService.js";
// import { Prisma } from "@prisma/client";
import { PrismaErrorHandler } from "../service/ErrorHandler.js";
import { CompanyCommandParameter } from "../DTO/CommandParameters.js";

export const GetCompanyController = async (
  _req: Request,
  _res: Response,
): Promise<Response<CommonserviceResultDto<CompanyResultDto>>> => {
  try {
    if (_req.query.id) {
      const result: CompanyDto | null = await GetCompanysByIdService(
        Number(_req.query.id),
      );
      const company = result ? [result] : [];
      return _res.status(200).json({
        Result: company,
        TotalCount: company.length,
        StatusResult: { Code: 200, Description: "Success" },
      });
    }

    const result: CompanyDto[] = await GetCompanyService();
    return _res.status(200).json({
      Result: result,
      TotalCount: result.length,
      StatusResult: { Code: 200, Description: "Success" },
    });
  } catch (error) {
    console.error("GET COMPANY ERROR:", error);
    return _res.status(500).json({
      Result: [],
      TotalCount: 0,
      StatusResult: {
        Code: 400,
        Description: error instanceof Error ? error.message : "Failed",
      },
    });
  }
};

export const GetCompanysByIdController = async (
  _req: Request,
  _res: Response,
): Promise<Response<CommonserviceResultDto<CompanyResultDto>>> => {
  const id = Number(_req.query.id);
  try {
    const result: CompanyDto | null = await GetCompanysByIdService(id);
    const company = result ? [result] : [];
    return _res.status(200).json({
      Result: company,
      TotalCount: company.length,
      StatusResult: { Code: 200, Description: "Success" },
    });
  } catch (error) {
    return _res.status(500).json({
      Result: [],
      TotalCount: 0,
      StatusResult: {
        Code: 400,
        Description: error instanceof Error ? error.message : "Failed",
      },
    });
  }
};

export const AddCompanyController = async (_req: Request, _res: Response) => {
  try {
    const payload: CompanyCommandParameter = _req.body;
    const result: CompanyDto | null = await AddCompanyService(payload);
    // const company = result ? [result] : [];
    _res.status(200).json({
      Result: result?.id,
      // TotalCount: company.length,
      StatusResult: { Code: 200, Description: "Success" },
    });
  } catch (error) {
    PrismaErrorHandler(error, _req, _res);
  }
};

export const UpdateCompany = async (_req: Request, _res: Response) => {
  try {
    const id = Number(_req.query.id);
    const payload = _req.body;
    await UpdateCompanyService(id, payload);
    _res.status(200).json({
      Result: null,
      // TotalCount: result.length,
      StatusResult: { Code: 200, Description: "Success" },
    });
  } catch (error) {
    PrismaErrorHandler(error, _req, _res);
  }
};

export const DeleteCompany = async (_req: Request, _res: Response) => {
  try {
    const id = Number(_req.query.id);
    await DeleteCompanyService(id);
    _res.send(200).json({
      Result: null,
      // TotalCount: result.length,
      StatusResult: { Code: 200, Description: "Success" },
    });
  } catch (error) {
    PrismaErrorHandler(error, _req, _res);
  }
};
