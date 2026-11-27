import { Request, Response } from "express";
// import { CompanyResultDto } from "../resultDto/CommonResultDto.js";
import prisma from "../config/prisma.js";
import { CompanyDto } from "../DTO/CommonDto.js";
import { CompanyCommandParameter } from "../DTO/CommandParameters.js";

export const GetCompanyService = async (): Promise<CompanyDto[]> => {
  const result = await prisma.company.findMany({
    orderBy: { createdAt: "asc" },
  });
  return result;
};

export const GetCompanysByIdService = async (
  id: number,
): Promise<CompanyDto | null> => {
  const result = await prisma.company.findUnique({
    where: { id: id },
  });
  return result;
};

export const AddCompanyService = async (
  payload: CompanyCommandParameter,
): Promise<CompanyDto | null> => {
  const result = await prisma.company.create({
    data: payload,
  });
  return result;
};

export const UpdateCompanyService = async (
  id: number,
  payload: CompanyCommandParameter,
) => {
  await prisma.company.update({
    data: payload,
    where: { id: id },
  });
};

export const DeleteCompanyService = async (id: number) => {
  await prisma.company.delete({
    where: { id: id },
  });
};
