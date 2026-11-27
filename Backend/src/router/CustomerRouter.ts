import { Router } from "express";
import {
  CreateCustomerController,
  DeleteCustomerController,
  GetCustomerByIdController,
  GetCustomerController,
  UpdateCustomerController,
} from "../controller/CustomerController.js";
import { CheckUserLogged } from "../middlerware/AuthMiddleWare.js";

const CustomerRouter = Router();

// Allow public customer creation (Registration)
CustomerRouter.post("/", CreateCustomerController);

// Protect all remaining customer operations (Only logged-in users can view, update, or delete)
CustomerRouter.use(CheckUserLogged);

CustomerRouter.get("/", GetCustomerController);
CustomerRouter.get("/:id", GetCustomerByIdController);
CustomerRouter.put("/:id", UpdateCustomerController);
CustomerRouter.delete("/:id", DeleteCustomerController);

export default CustomerRouter;
