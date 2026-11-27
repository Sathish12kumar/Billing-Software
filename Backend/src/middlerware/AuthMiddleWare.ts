import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const KEY = process.env.KEY || "";
const RefreshKEY = process.env.REFRESH || "";

export interface PayloadType extends JwtPayload {
  customerId: number;
  username: string;
  email: string;
}

export const CreateToken = (payload: {
  customerId: number;
  username: string;
  email: string;
}): string => {
  return jwt.sign({ ...payload, type: "access" }, KEY, {
    expiresIn: "2h",
  });
};

export const CreateRefreshToken = (payload: {
  customerId: number;
  username: string;
  email: string;
}): string => {
  return jwt.sign({ ...payload, type: "refresh" }, RefreshKEY, {
    expiresIn: "7d",
  });
};

export const VerifyToken = (token: string): PayloadType | null => {
  try {
    const decoded = jwt.verify(token, KEY) as PayloadType;
    return decoded;
  } catch (error) {
    return null;
  }
};

export const VerifyRefreshToken = (token: string): PayloadType | null => {
  try {
    const decoded = jwt.verify(token, RefreshKEY) as PayloadType;
    return decoded;
  } catch (error) {
    return null;
  }
};

export interface AuthenticatedRequest extends Request {
  user?: PayloadType;
}

export const CheckUserLogged = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const authHeader = req.headers.authorization;
    const bearerToken =
      authHeader && authHeader.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : null;
    const cookieToken =
      req.cookies?.token ||
      req.cookies?.accessToken ||
      req.cookies?._Token_;
    const token = cookieToken || bearerToken;

    if (!token) {
      return res.status(401).json({
        Result: null,
        StatusResult: {
          Code: 401,
          Description: "Authentication required. Please login.",
        },
      });
    }

    const payload = VerifyToken(token);
    if (!payload) {
      return res.status(401).json({
        Result: null,
        StatusResult: {
          Code: 401,
          Description: "Invalid or expired token.",
        },
      });
    }

    req.user = payload;

    next();
  } catch (error) {
    return res.status(500).json({
      Result: null,
      StatusResult: {
        Code: 500,
        Description:
          error instanceof Error ? error.message : "Authentication error",
      },
    });
  }
};
