import { Router } from "express";
import {
  AddCompanyController,
  DeleteCompany,
  GetCompanyController,
  GetCompanysByIdController,
  UpdateCompany,
} from "../controller/CompanyController.js";
import { CheckUserLogged } from "../middlerware/AuthMiddleWare.js";

const CompanyRouter = Router();

// Protect all company routes with authentication check
CompanyRouter.use(CheckUserLogged);

CompanyRouter.get("/", GetCompanyController);
CompanyRouter.get("/:id", GetCompanysByIdController);
CompanyRouter.post("/", AddCompanyController);
CompanyRouter.put("/:id", UpdateCompany);
CompanyRouter.delete("/:id", DeleteCompany);

export default CompanyRouter;
