export interface CompanyCommandParameter {
  CompanyName: string;
  CompanyEmail: string;
  CompanyPhone: string;
  GSTNumber: string;
  Address: string;
}

export interface CustomerCommandParameter {
  FirstName: string;
  LastName?: string | null;
  Email: string;
  Phone: string;
  Password: string;
  CompanyId: number;
}

export interface ProductCommandParameter {
  Name: string;
  Description?: string | null;
  SKU: string;
  Price: number;
  TaxPercentage: number;
  Unit: string;
  StockQuantity: number;
}

export interface InvoiceItemCommandParameter {
  Description?: string | null;
  Price: number;
  TaxPercentage: number;
  Unit: string;
  StockQuantity: number;
}

export interface InvoiceCommandParameter {
  InvoiceNumber: string;
  CustomerId: number;
  InvoiceDate: Date;
  DueDate?: Date | null;
  SubTotal: number;
  Discount: number;
  TaxAmount: number;
  TotalAmount: number;
  PaymentStatus?: string | null;
  Notes?: string | null;
}
