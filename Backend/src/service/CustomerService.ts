import { Company, Customer } from "@prisma/client";
import prisma from "../config/prisma.js";
import { CustomerCommandParameter } from "../DTO/CommandParameters.js";
import { CustomerDto } from "../DTO/CommonDto.js";

const mapToDto = (
  item: Customer & { Company: Company | null },
): CustomerDto => {
  return {
    id: item.id,
    FirstName: item.FirstName,
    LastName: item.LastName,
    Email: item.Email,
    Phone: item.Phone,
    Password: item.Password,
    CompanyId: item.CompanyId,

    CompanyName: item.Company?.CompanyName || "",
    CompanyEmail: item.Company?.CompanyEmail || "",
    CompanyPhone: item.Company?.CompanyPhone || "",
    GSTNumber: item.Company?.GSTNumber || "",
    Address: item.Company?.Address || "",
  };
};
export const GetCustomerService = async (): Promise<CustomerDto[]> => {
  const res = await prisma.customer.findMany({
    orderBy: { id: "asc" },
    include: { Company: true },
  });
  return res.map((item) => mapToDto(item));
};

export const GetCustomerByIdService = async (
  id: number,
): Promise<CustomerDto | null> => {
  const res = await prisma.customer.findUnique({
    where: { id: id },
    include: { Company: true },
  });
  if (!res) return null;
  return mapToDto(res);
};

export const CreateCustomerService = async (
  data: CustomerCommandParameter,
): Promise<CustomerDto> => {
  const res = await prisma.customer.create({
    data: data,
    include: { Company: true },
  });
  return mapToDto(res);
};

export const UpdateCustomerService = async (
  id: number,
  data: CustomerCommandParameter,
) => {
  prisma.customer.update({
    where: { id: id },
    data: data,
  });
};

export const DeleteCustomerService = async (id: number) => {
  prisma.customer.delete({
    where: { id: id },
  });
};
