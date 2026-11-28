export interface CompanyDto {
  id: number;
  CompanyName: string;
  CompanyEmail: string;
  CompanyPhone: string;
  GSTNumber: string;
  Address: string;
  createdAt: Date;
}

export interface CustomerDto {
  id: number;
  FirstName: string;
  LastName?: string | null;
  Email: string;
  Phone: string;
  Password: string;
  CompanyId: number;
  CompanyName: string;
  CompanyEmail: string;
  CompanyPhone: string;
  GSTNumber: string;
  Address: string;
}

export interface ProductDto {
  id: number;
  Name: string;
  Description?: string | null;
  SKU: string;
  Price: number;
  TaxPercentage: number;
  Unit: number;
  StockQuantity: number;
}

export interface InvoiceItemDto {
  id?: number;
  InvoiceNumber?: string;
  Description?: string | null;
  Price: number ;
  TaxPercentage: number;
  Unit: string;
  Quantity: number;
  ProductId?: number | null;
  Products?: ProductDto | null;
}

export interface CreateInvoiceItemDto {
  Description?: string | null;
  Price: number;
  TaxPercentage?: number;
  Unit?: string;
  Quantity: number;
  ProductId?: number | null;
}

export interface InvoiceDto {
  InvoiceNumber: string;
  CompanyId: number;
  CustomerId: number;
  InvoiceDate: Date | string;
  DueDate?: Date | string | null;
  SubTotal: number ;
  Discount: number ;
  TaxAmount: number ;
  TotalAmount: number ;
  PaymentStatus?: string | null;
  Notes?: string | null;

  Company?: CompanyDto;
  Customers?: CustomerDto;
  invoiceItems?: InvoiceItemDto[];
}

export interface CreateInvoiceDto {
  InvoiceNumber?: string;
  CompanyId: number;
  CustomerId: number;
  InvoiceDate?: string | Date;
  DueDate?: string | Date | null;
  SubTotal?: number;
  Discount?: number;
  TaxAmount?: number;
  TotalAmount?: number;
  PaymentStatus?: string;
  Notes?: string | null;
  items?: CreateInvoiceItemDto[];
}

export interface LoginDto {
  identifier?: string;
  Email?: string;
  FirstName?: string;
  Password: string;
}

export interface AuthCustomerDto {
  id: number;
  FirstName: string;
  LastName?: string | null;
  Email: string;
  Phone: string;
}

export interface AuthResponseDto {
  Customer: AuthCustomerDto;
  Token: string;
  RefreshToken: string;
}

export interface DashboardMetricsDto {
  totalInvoices: number;
  totalRevenue: number;
  totalPaidAmount: number;
  totalUnpaidAmount: number;
  totalCustomers: number;
  totalCompanies: number;
  totalProducts: number;
  paidInvoicesCount: number;
  unpaidInvoicesCount: number;
  partiallyPaidCount: number;
}

export interface DashboardDto {
  metrics: DashboardMetricsDto;
  recentInvoices: InvoiceDto[];
  recentCustomers: CustomerDto[];
}
