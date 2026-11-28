import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import CompanyRouter from "./router/CompanyRouter.js";
import AuthRouter from "./router/AuthRouter.js";
import CustomerRouter from "./router/CustomerRouter.js";
import ProductRouter from "./router/ProductRouter.js";
import InvoiceRouter from "./router/InvoiceRouter.js";
import DashboardRouter from "./router/DashboardRouter.js";
import { CheckUserLogged } from "./middlerware/AuthMiddleWare.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT;

// Enable CORS with credentials for cookies
app.use(
  cors({
    origin: process.env.CROS_ALLOW,
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());

// Public Auth Endpoints (Login, Logout, Refresh)
app.use("/api/auth", AuthRouter);
app.use("/api", AuthRouter); // Supports both /api/login and /api/auth/login

// Protected API Routes - Only allow if user is logged in
app.use("/api/dashboard", CheckUserLogged, DashboardRouter);
app.use("/api/company", CheckUserLogged, CompanyRouter);
app.use("/api/customer", CustomerRouter);
app.use("/api/product", CheckUserLogged, ProductRouter);
app.use("/api/invoice", CheckUserLogged, InvoiceRouter);

// Global error handler
app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
  return res.status(500).json({
    Result: null,
    StatusResult: {
      Code: 500,
      Description: error.message,
    },
  });
});

// Hello World endpoint
app.get("/", (_req: Request, res: Response) => {
  res.json({
    message: "Hello World from Express + TypeScript + Prisma (MSSQL)!",
  });
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
