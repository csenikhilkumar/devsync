import { Request,Response,NextFunction } from "express";
import {z} from "zod"
import { ApiError } from "../utils/ApiError";
import { StatusCodes } from "http-status-codes";

export const validate = (schema : z.ZodType)=>(req:Request,res:Response,next:NextFunction) : void=>{
    const result = schema.safeParse(req.body);
    

    if (!result.success){
        const errors = result.error.issues.map((issue)=>({
            field : issue.path.join("."),
            message : issue.message,
        }))
       
        
        next(new ApiError(StatusCodes.BAD_REQUEST,"Validation failed",errors))
        return;
    }

    req.body = result.data;
    next();
    
    

};