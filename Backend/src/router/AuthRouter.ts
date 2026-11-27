import { Router } from "express";
import {
  LoginController,
  LogoutController,
  RefreshTokenController,
  GetProfileController,
} from "../controller/AuthController.js";
import { CreateCustomerController } from "../controller/CustomerController.js";
import { CheckUserLogged } from "../middlerware/AuthMiddleWare.js";

const AuthRouter = Router();

// Public Authentication endpoints
AuthRouter.post("/login", LoginController);
AuthRouter.post("/register", CreateCustomerController);
AuthRouter.post("/logout", LogoutController);
AuthRouter.post("/refresh", RefreshTokenController);

// Protected user profile endpoint
AuthRouter.get("/profile", CheckUserLogged, GetProfileController);

export default AuthRouter;
