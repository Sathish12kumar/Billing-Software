import prisma from "../config/prisma.js";
import { CreateInvoiceDto } from "../DTO/CommonDto.js";

export const CreateInvoiceService = async (data: CreateInvoiceDto) => {
  const companyId = Number(data.CompanyId);
  const customerId = Number(data.CustomerId);

  // Validate Company existence
  const company = await prisma.company.findUnique({
    where: { id: companyId },
  });
  if (!company) {
    throw new Error(`Referenced Company with ID ${companyId} does not exist`);
  }

  // Validate Customer existence
  const customer = await prisma.customer.findUnique({
    where: { id: customerId },
  });
  if (!customer) {
    throw new Error(`Referenced Customer with ID ${customerId} does not exist`);
  }

  // Auto-generate Invoice Number if not provided
  const invoiceNumber =
    data.InvoiceNumber?.trim() ||
    `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  // Calculate items and totals
  const items = data.items || [];
  let calculatedSubTotal = 0;
  let calculatedTaxAmount = 0;

  const invoiceItemsData = items.map((item) => {
    const qty = Number(item.Quantity) || 1;
    const price = Number(item.Price) || 0;
    const taxPct = Number(item.TaxPercentage) || 0;

    const itemTotal = price * qty;
    const itemTax = (itemTotal * taxPct) / 100;

    calculatedSubTotal += itemTotal;
    calculatedTaxAmount += itemTax;

    return {
      Description: item.Description || "Item",
      Price: price,
      TaxPercentage: taxPct,
      Unit: item.Unit || "pcs",
      Quantity: qty,
      ProductId: item.ProductId ? Number(item.ProductId) : null,
    };
  });

  const discount = Number(data.Discount) || 0;
  const subTotal = data.SubTotal !== undefined ? Number(data.SubTotal) : calculatedSubTotal;
  const taxAmount = data.TaxAmount !== undefined ? Number(data.TaxAmount) : calculatedTaxAmount;
  const totalAmount =
    data.TotalAmount !== undefined
      ? Number(data.TotalAmount)
      : subTotal - discount + taxAmount;

  const result = await prisma.invoice.create({
    data: {
      InvoiceNumber: invoiceNumber,
      CompanyId: companyId,
      CustomerId: customerId,
      InvoiceDate: data.InvoiceDate ? new Date(data.InvoiceDate) : new Date(),
      DueDate: data.DueDate ? new Date(data.DueDate) : null,
      SubTotal: subTotal,
      Discount: discount,
      TaxAmount: taxAmount,
      TotalAmount: totalAmount,
      PaymentStatus: data.PaymentStatus || "unpaid",
      Notes: data.Notes || null,
      invoiceItems: {
        create: invoiceItemsData,
      },
    },
    include: {
      Company: true,
      Customers: true,
      invoiceItems: {
        include: {
          Products: true,
        },
      },
    },
  });

  return result;
};

export const GetInvoicesService = async () => {
  return prisma.invoice.findMany({
    orderBy: { InvoiceDate: "desc" },
    include: {
      Company: true,
      Customers: true,
      invoiceItems: {
        include: {
          Products: true,
        },
      },
    },
  });
};

export const GetInvoiceByNumberService = async (invoiceNumber: string) => {
  return prisma.invoice.findUnique({
    where: { InvoiceNumber: invoiceNumber },
    include: {
      Company: true,
      Customers: true,
      invoiceItems: {
        include: {
          Products: true,
        },
      },
    },
  });
};

export const UpdateInvoiceService = async (
  invoiceNumber: string,
  data: Partial<CreateInvoiceDto>,
) => {
  const updateData: any = {};

  if (data.CompanyId) updateData.CompanyId = Number(data.CompanyId);
  if (data.CustomerId) updateData.CustomerId = Number(data.CustomerId);
  if (data.DueDate) updateData.DueDate = new Date(data.DueDate);
  if (data.SubTotal !== undefined) updateData.SubTotal = Number(data.SubTotal);
  if (data.Discount !== undefined) updateData.Discount = Number(data.Discount);
  if (data.TaxAmount !== undefined) updateData.TaxAmount = Number(data.TaxAmount);
  if (data.TotalAmount !== undefined) updateData.TotalAmount = Number(data.TotalAmount);
  if (data.PaymentStatus !== undefined) updateData.PaymentStatus = data.PaymentStatus;
  if (data.Notes !== undefined) updateData.Notes = data.Notes;

  return prisma.invoice.update({
    where: { InvoiceNumber: invoiceNumber },
    data: updateData,
    include: {
      Company: true,
      Customers: true,
      invoiceItems: true,
    },
  });
};

export const DeleteInvoiceService = async (invoiceNumber: string) => {
  return prisma.invoice.delete({
    where: { InvoiceNumber: invoiceNumber },
  });
};
