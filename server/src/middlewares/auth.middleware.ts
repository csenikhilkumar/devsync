import { NextFunction, Request,Response } from "express";
import jwt from "jsonwebtoken"
import { UserRole } from "../models/user";
import { ApiError } from "../utils/ApiError";
import { StatusCodes } from "http-status-codes";
import env from "dotenv"
env.config()


const JWT_SECRET = process.env.JWT_ACCESS_TOKEN_SECRET
interface AuthUserPayload {
    userId : string,
    role : UserRole
}

declare global {
    namespace Express{
        interface Request{
            user ? : AuthUserPayload
        }
    }
}

export const protect =(
    req:Request,
    res:Response,
    next : NextFunction
):void=>{
    const authHeader = req.headers.authorization as string
    console.log(authHeader)
    if(!authHeader || !authHeader.startsWith("Bearer ")){
        next(new ApiError(StatusCodes.UNAUTHORIZED,"Not authorized, no token"))
        return;
    }
    const token = authHeader.split(" ")[1];
    const secret = JWT_SECRET

    if(!secret){
        next(new Error("JWT_ACCESS_TOKEN_SECRET is not defined in .env"))
        return
    }
    try {
        console.log("hello")
        const decoded = jwt.verify(token,secret)
        
        if(typeof decoded === "string" || !decoded.userId){
            next(
                new ApiError(StatusCodes.UNAUTHORIZED,"Not Authorized, invalid Access token")
            )
            return
        }

        req.user = {
            userId : String(decoded.userId),
            role : decoded.role as UserRole
        }
        next()
    } catch (error) {
        console.log("Jwt error",error)
        next(
            new ApiError(StatusCodes.UNAUTHORIZED,"Not Authorized, Invalid Access token")
        )
    }
}