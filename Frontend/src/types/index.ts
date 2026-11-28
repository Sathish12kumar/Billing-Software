export interface StatusResult {
  Code: number;
  Description: string;
}

export interface ApiResponse<T> {
  Result: T;
  TotalCount?: number;
  StatusResult: StatusResult;
}

export interface Customer {
  id?: number;
  FirstName: string;
  LastName?: string | null;
  Email: string;
  Phone: string;
  Password?: string;
  CompanyId?: number;
}

export interface Company {
  id?: number;
  CompanyName: string;
  CompanyEmail: string;
  CompanyPhone: string;
  GSTNumber: string;
  Address: string;
  createdAt?: string;
}

export interface Product {
  id?: number;
  Name: string;
  Description?: string | null;
  SKU: string;
  Price: number;
  TaxPercentage: number;
  Unit: string;
  StockQuantity: number;
}

export interface InvoiceItem {
  id?: number;
  InvoiceNumber?: string;
  Description?: string | null;
  Price: number;
  TaxPercentage: number;
  Unit: string;
  Quantity: number;
  ProductId?: number | null;
}

export interface Invoice {
  InvoiceNumber: string;
  CompanyId: number;
  CustomerId: number;
  InvoiceDate: string;
  DueDate?: string | null;
  SubTotal: number;
  Discount: number;
  TaxAmount: number;
  TotalAmount: number;
  PaymentStatus?: string | null;
  Notes?: string | null;

  Company?: Company;
  Customers?: Customer;
  invoiceItems?: InvoiceItem[];
}

export interface CreateInvoiceInput {
  InvoiceNumber?: string;
  CompanyId: number;
  CustomerId: number;
  InvoiceDate?: string;
  DueDate?: string | null;
  SubTotal?: number;
  Discount?: number;
  TaxAmount?: number;
  TotalAmount?: number;
  PaymentStatus?: string;
  Notes?: string | null;
  items: Array<{
    Description?: string;
    Price: number;
    TaxPercentage?: number;
    Unit?: string;
    Quantity: number;
    ProductId?: number | null;
  }>;
}

export interface AuthResponse {
  Customer: Customer;
  Token: string;
  RefreshToken: string;
}

export interface DashboardMetrics {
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

export interface DashboardData {
  metrics: DashboardMetrics;
  recentInvoices: Invoice[];
  recentCustomers: Customer[];
}
