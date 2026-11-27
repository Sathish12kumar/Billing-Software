import {
  CompanyDto,
  CustomerDto,
  InvoiceDto,
  InvoiceItemDto,
  ProductDto,
} from "../DTO/CommonDto.js";

interface StatusResultDto {
  Code: number;
  Description: string;
}

interface commonResultDto {
  TotalCount: number;
  StatusResult: StatusResultDto;
}

export interface CompanyResultDto extends commonResultDto {
  Result: CompanyDto[];
}

export interface CustomerResultDto extends commonResultDto {
  Result: CustomerDto[];
}

export interface ProductResultDto extends commonResultDto {
  Result: ProductDto[];
}

export interface InvoiceItemResultDto extends commonResultDto {
  Result: InvoiceItemDto[];
}

export interface InvoiceResultDto extends commonResultDto {
  Result: InvoiceDto[];
}

export interface CommonserviceResultDto<T> {
  Result: T;
  TotalCount: number;
  StatusResult: StatusResultDto;
}
