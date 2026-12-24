import { NextFunction, Request,Response } from "express";
import mongoose from "mongoose"
import {ApiError} from "../utils/ApiError"
import { StatusCodes } from "http-status-codes";
import { object, success } from "zod";
import { Logger } from "../utils/logger";

export const errorHandler = (
    err : unknown,
    req : Request,
    res : Response,
    next : NextFunction
):void=>{
    if(err instanceof ApiError){
        const location = 
            process.env.NODe_ENV !== "production"
            ? err.stack?.split("\n")[1]?.trim() || ""
            : "";

        Logger.warn(
            `${err.statusCode} ${req.method} ${req.originalUrl} - ${err.message} ${ location ? `(${location})` : "" }`
        )
        res.status(err.statusCode).json({
            success : false ,
            message : err.message,
            errors : err.errors
        })
        return
    }


    if (err instanceof mongoose.Error.CastError){
        res.status(StatusCodes.BAD_REQUEST).json({
            success : false ,
            message : `Invalid ${err.path} : ${err.value}`,
            errors : [], 
        })
    }

    if (typeof err ===  "object" && 
        err !== null && 
        "code" in err && 
        (err as {code : number}).code ===11000

    ){
        res.status(StatusCodes.CONFLICT).json({
            success : false ,
            message : "Duplicate value alreaddy exists",
            error : []
        })
        return ;
    }


    console.log("Unhandeled Error",err)

    const message = err instanceof Error ? err.message : "INternal server error";

    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        success : false,
        message,
        ...(process.env.NODE_ENV !== "production" && err instanceof Error
        ? {stack : err.stack} 
        :{})
    })
    
}