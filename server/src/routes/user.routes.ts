import { Router } from "express";
import { getMe, loginUser, registerUser } from "../controllers/auth.controller";
import { validate } from "../middlewares/validate"
import { loginSchema, registerSchema } from "../schemas/auth.schema";
import { protect } from "../middlewares/auth.middleware";
import { logOutUser, refreshAccessToken } from "../controllers/session.controller";
export const loginAndSignUpRoute = Router()

loginAndSignUpRoute.post("/signUp",validate(registerSchema),registerUser)
loginAndSignUpRoute.post("/login",validate(loginSchema),loginUser)
loginAndSignUpRoute.post("/refresh",refreshAccessToken)
loginAndSignUpRoute.post("/logout",logOutUser)
loginAndSignUpRoute.get("/me",protect,getMe)