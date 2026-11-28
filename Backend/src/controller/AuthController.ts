import { Request, Response } from "express";
import { PrismaErrorHandler } from "../service/ErrorHandler.js";
import {
  LoginCustomerService,
  RefreshCustomerTokenService,
} from "../service/AuthService.js";
import { AuthenticatedRequest } from "../middlerware/AuthMiddleWare.js";
import prisma from "../config/prisma.js";

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "none" as const,
  path: "/",
};

export const LoginController = async (req: Request, res: Response) => {
  try {
    const result = await LoginCustomerService(req.body);

    // Set HTTP-only cookies
    res.cookie("token", result.Token, {
      ...COOKIE_OPTIONS,
      maxAge: 2 * 60 * 60 * 1000, // 2 hours
    });
    res.cookie("accessToken", result.Token, {
      ...COOKIE_OPTIONS,
      maxAge: 2 * 60 * 60 * 1000, // 2 hours
    });
    res.cookie("refreshToken", result.RefreshToken, {
      ...COOKIE_OPTIONS,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return res.status(200).json({
      Result: result,
      StatusResult: { Code: 200, Description: "Login successful" },
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("Invalid credentials")
    ) {
      return res.status(401).json({
        Result: null,
        StatusResult: { Code: 401, Description: error.message },
      });
    }
    return PrismaErrorHandler(error, req, res);
  }
};

export const LogoutController = async (
  _req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    res.clearCookie("token", { path: "/" });
    res.clearCookie("accessToken", { path: "/" });
    res.clearCookie("_Token_", { path: "/" });
    res.clearCookie("refreshToken", { path: "/" });
    res.clearCookie("refresh", { path: "/" });

    return res.status(200).json({
      Result: null,
      StatusResult: { Code: 200, Description: "Logged out successfully" },
    });
  } catch (error) {
    return PrismaErrorHandler(error, _req, res);
  }
};

export const RefreshTokenController = async (req: Request, res: Response) => {
  try {
    const token =
      req.cookies?.refreshToken ||
      req.cookies?.refresh ||
      req.body?.refreshToken ||
      (req.headers["x-refresh-token"] as string);

    if (!token) {
      return res.status(401).json({
        Result: null,
        StatusResult: {
          Code: 401,
          Description: "Refresh token is required",
        },
      });
    }

    const result = await RefreshCustomerTokenService(token);

    // Set updated cookies
    res.cookie("token", result.Token, {
      ...COOKIE_OPTIONS,
      maxAge: 2 * 60 * 60 * 1000,
    });
    res.cookie("accessToken", result.Token, {
      ...COOKIE_OPTIONS,
      maxAge: 2 * 60 * 60 * 1000,
    });
    res.cookie("refreshToken", result.RefreshToken, {
      ...COOKIE_OPTIONS,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.cookie("refreshToken", result.RefreshToken, {
      ...COOKIE_OPTIONS,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      Result: result,
      StatusResult: {
        Code: 200,
        Description: "Token refreshed successfully",
      },
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes("Invalid or expired") ||
        error.message.includes("not found"))
    ) {
      return res.status(401).json({
        Result: null,
        StatusResult: { Code: 401, Description: error.message },
      });
    }
    return PrismaErrorHandler(error, req, res);
  }
};

export const GetProfileController = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    if (!req.user?.customerId) {
      return res.status(401).json({
        Result: null,
        StatusResult: { Code: 401, Description: "Unauthorized" },
      });
    }

    const customer = await prisma.customer.findUnique({
      where: { id: req.user.customerId },
      select: {
        id: true,
        FirstName: true,
        LastName: true,
        Email: true,
        Phone: true,
      },
    });

    if (!customer) {
      return res.status(404).json({
        Result: null,
        StatusResult: { Code: 404, Description: "Customer not found" },
      });
    }

    return res.status(200).json({
      Result: customer,
      StatusResult: { Code: 200, Description: "Success" },
    });
  } catch (error) {
    return PrismaErrorHandler(error, req, res);
  }
};

// Aliases for compatibility
export const AuthController = LoginController;
