import { Router } from "express";
import {
  CreateInvoiceController,
  DeleteInvoiceController,
  GetInvoiceByNumberController,
  GetInvoicesController,
  UpdateInvoiceController,
} from "../controller/InvoiceController.js";
import { CheckUserLogged } from "../middlerware/AuthMiddleWare.js";

const InvoiceRouter = Router();

// Protect all invoice routes with authentication check
InvoiceRouter.use(CheckUserLogged);

InvoiceRouter.get("/", GetInvoicesController);
InvoiceRouter.get("/:invoiceNumber", GetInvoiceByNumberController);
InvoiceRouter.post("/", CreateInvoiceController);
InvoiceRouter.put("/:invoiceNumber", UpdateInvoiceController);
InvoiceRouter.delete("/:invoiceNumber", DeleteInvoiceController);

export default InvoiceRouter;
