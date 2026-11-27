import prisma from "../config/prisma.js";
import {
  CreateRefreshToken,
  CreateToken,
  VerifyRefreshToken,
} from "../middlerware/AuthMiddleWare.js";
import { AuthResponseDto, LoginDto } from "../DTO/CommonDto.js";

export const LoginCustomerService = async (
  loginData: LoginDto,
): Promise<AuthResponseDto> => {
  const identifier =
    loginData.identifier || loginData.Email || loginData.FirstName;
  if (!identifier || !loginData.Password) {
    throw new Error("Email/Username and Password are required");
  }

  // Find customer in database by Email OR FirstName
  const customer = await prisma.customer.findFirst({
    where: {
      OR: [{ Email: identifier }, { FirstName: identifier }],
    },
  });

  if (!customer) {
    throw new Error("Invalid credentials: Customer not found");
  }

  if (customer.Password !== loginData.Password) {
    throw new Error("Invalid credentials: Password does not match");
  }

  const tokenPayload = {
    customerId: customer.id,
    username: customer.FirstName,
    email: customer.Email,
  };

  const token = CreateToken(tokenPayload);
  const refreshToken = CreateRefreshToken(tokenPayload);

  return {
    Customer: {
      id: customer.id,
      FirstName: customer.FirstName,
      LastName: customer.LastName,
      Email: customer.Email,
      Phone: customer.Phone,
    },
    Token: token,
    RefreshToken: refreshToken,
  };
};

export const RefreshCustomerTokenService = async (
  refreshToken: string,
): Promise<{
  Token: string;
  RefreshToken: string;
  Customer: {
    id: number;
    FirstName: string;
    LastName?: string | null;
    Email: string;
    Phone: string;
  };
}> => {
  if (!refreshToken) {
    throw new Error("Refresh token required");
  }

  const payload = VerifyRefreshToken(refreshToken);
  if (!payload || !payload.customerId) {
    throw new Error("Invalid or expired refresh token");
  }

  // Verify customer still exists in database
  const customer = await prisma.customer.findUnique({
    where: { id: payload.customerId },
  });

  if (!customer) {
    throw new Error("Customer not found");
  }

  const tokenPayload = {
    customerId: customer.id,
    username: customer.FirstName,
    email: customer.Email,
  };

  const newToken = CreateToken(tokenPayload);
  const newRefreshToken = CreateRefreshToken(tokenPayload);

  return {
    Token: newToken,
    RefreshToken: newRefreshToken,
    Customer: {
      id: customer.id,
      FirstName: customer.FirstName,
      LastName: customer.LastName,
      Email: customer.Email,
      Phone: customer.Phone,
    },
  };
};
