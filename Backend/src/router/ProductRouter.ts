import { Router } from "express";
import {
  AddProductController,
  DeleteProductController,
  GetProductController,
  UpdateProductController,
} from "../controller/ProductController.js";
import { CheckUserLogged } from "../middlerware/AuthMiddleWare.js";

const ProductRouter = Router();

// Protect all product routes with authentication check
ProductRouter.use(CheckUserLogged);

ProductRouter.get("/", GetProductController);
ProductRouter.get("/:id", GetProductController);
ProductRouter.post("/", AddProductController);
ProductRouter.put("/:id", UpdateProductController);
ProductRouter.delete("/:id", DeleteProductController);

export default ProductRouter;
