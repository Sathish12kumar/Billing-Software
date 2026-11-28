import { Router } from "express";
import { GetDashboardController } from "../controller/DashboardController.js";
import { CheckUserLogged } from "../middlerware/AuthMiddleWare.js";

const DashboardRouter = Router();

// Protect all dashboard endpoints with authentication
DashboardRouter.use(CheckUserLogged);

DashboardRouter.get("/", GetDashboardController);

export default DashboardRouter;
