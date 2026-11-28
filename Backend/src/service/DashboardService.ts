import prisma from "../config/prisma.js";
import { DashboardDto, CustomerDto, InvoiceDto } from "../DTO/CommonDto.js";

export const GetDashboardDataService = async (): Promise<DashboardDto> => {
  const [
    totalCompanies,
    totalCustomers,
    totalProducts,
    invoicesSummary,
    recentInvoicesRaw,
    recentCustomersRaw,
  ] = await Promise.all([
    prisma.company.count(),
    prisma.customer.count(),
    prisma.product.count(),
    prisma.invoice.findMany({
      select: {
        TotalAmount: true,
        PaymentStatus: true,
      },
    }),
    prisma.invoice.findMany({
      take: 5,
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
    }),
    prisma.customer.findMany({
      take: 5,
      orderBy: { id: "desc" },
      include: {
        Company: true,
      },
    }),
  ]);

  let totalRevenue = 0;
  let totalPaidAmount = 0;
  let totalUnpaidAmount = 0;
  let paidInvoicesCount = 0;
  let unpaidInvoicesCount = 0;
  let partiallyPaidCount = 0;

  for (const inv of invoicesSummary) {
    const amount = Number(inv.TotalAmount) || 0;
    totalRevenue += amount;

    const status = inv.PaymentStatus?.toLowerCase();
    if (status === "paid") {
      totalPaidAmount += amount;
      paidInvoicesCount++;
    } else if (status === "partially_paid") {
      totalUnpaidAmount += amount;
      partiallyPaidCount++;
    } else {
      totalUnpaidAmount += amount;
      unpaidInvoicesCount++;
    }
  }

  const recentInvoices: InvoiceDto[] = recentInvoicesRaw.map((inv) => ({
    InvoiceNumber: inv.InvoiceNumber,
    CompanyId: inv.CompanyId,
    CustomerId: inv.CustomerId,
    InvoiceDate: inv.InvoiceDate,
    DueDate: inv.DueDate,
    SubTotal: Number(inv.SubTotal) || 0,
    Discount: Number(inv.Discount) || 0,
    TaxAmount: Number(inv.TaxAmount) || 0,
    TotalAmount: Number(inv.TotalAmount) || 0,
    PaymentStatus: inv.PaymentStatus,
    Notes: inv.Notes,
    Company: inv.Company
      ? {
          id: inv.Company.id,
          CompanyName: inv.Company.CompanyName,
          CompanyEmail: inv.Company.CompanyEmail,
          CompanyPhone: inv.Company.CompanyPhone,
          GSTNumber: inv.Company.GSTNumber,
          Address: inv.Company.Address,
          createdAt: inv.Company.createdAt,
        }
      : undefined,
    Customers: inv.Customers
      ? {
          id: inv.Customers.id,
          FirstName: inv.Customers.FirstName,
          LastName: inv.Customers.LastName,
          Email: inv.Customers.Email,
          Phone: inv.Customers.Phone,
          Password: "",
          CompanyId: inv.Customers.CompanyId,
          CompanyName: inv.Company?.CompanyName || "",
          CompanyEmail: inv.Company?.CompanyEmail || "",
          CompanyPhone: inv.Company?.CompanyPhone || "",
          GSTNumber: inv.Company?.GSTNumber || "",
          Address: inv.Company?.Address || "",
        }
      : undefined,
    invoiceItems: inv.invoiceItems.map((it) => ({
      id: it.id,
      InvoiceNumber: it.InvoiceNumber,
      Description: it.Description,
      Price: Number(it.Price) || 0,
      TaxPercentage: it.TaxPercentage,
      Unit: it.Unit,
      Quantity: it.Quantity,
      ProductId: it.ProductId,
      Products: it.Products
        ? {
            id: it.Products.id,
            Name: it.Products.Name,
            Description: it.Products.Description,
            SKU: it.Products.SKU,
            Price: Number(it.Products.Price) || 0,
            TaxPercentage: it.Products.TaxPercentage,
            Unit: Number(it.Products.Unit) || 1,
            StockQuantity: it.Products.StockQuantity,
          }
        : null,
    })),
  }));

  const recentCustomers: CustomerDto[] = recentCustomersRaw.map((cust) => ({
    id: cust.id,
    FirstName: cust.FirstName,
    LastName: cust.LastName,
    Email: cust.Email,
    Phone: cust.Phone,
    Password: "",
    CompanyId: cust.CompanyId,
    CompanyName: cust.Company?.CompanyName || "",
    CompanyEmail: cust.Company?.CompanyEmail || "",
    CompanyPhone: cust.Company?.CompanyPhone || "",
    GSTNumber: cust.Company?.GSTNumber || "",
    Address: cust.Company?.Address || "",
  }));

  return {
    metrics: {
      totalInvoices: invoicesSummary.length,
      totalRevenue: Number(totalRevenue.toFixed(2)),
      totalPaidAmount: Number(totalPaidAmount.toFixed(2)),
      totalUnpaidAmount: Number(totalUnpaidAmount.toFixed(2)),
      totalCustomers,
      totalCompanies,
      totalProducts,
      paidInvoicesCount,
      unpaidInvoicesCount,
      partiallyPaidCount,
    },
    recentInvoices,
    recentCustomers,
  };
};
