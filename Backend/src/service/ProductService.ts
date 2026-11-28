import prisma from "../config/prisma.js";
import { ProductCommandParameter } from "../DTO/CommandParameters.js";
import { ProductDto } from "../DTO/CommonDto.js";

export const GetProductService = async () => {
  const result = await prisma.product.findMany({
    orderBy: { id: "asc" },
  });
  return result;
};

export const GetProductByIdService = async (id: number) => {
  const result = await prisma.product.findUnique({
    where: { id: id },
  });
  const product = result ? [result] : [];
  return product;
};

export const AddProductService = async (param: ProductCommandParameter) => {
  const result = await prisma.product.create({
    data: param,
  });
  return result;
};

export const UpdateProductService = async (
  id: number,
  param: ProductCommandParameter,
) => {
  const { id: _ignoredId, ...data } = param as unknown as Record<string, unknown>;
  const result = await prisma.product.update({
    data: data as unknown as ProductCommandParameter,
    where: { id: id },
  });
  return result;
};

export const DeleteProductService = async (id: number) => {
  const result = await prisma.product.delete({
    where: { id: id },
  });
  return result;
};
