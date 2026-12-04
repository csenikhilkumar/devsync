import { Request,Response,NextFunction } from "express";
import {z} from "zod"

export const validate = (schema : z.ZodType)=>(req:Request,res:Response,next:NextFunction) : void=>{
    const result = schema.safeParse(req.body);
    

    if (!result.success){
        const errors = result.error.issues.map((issue)=>({
            field : issue.path.join("."),
            message : issue.message,
        }))
        res.status(400).json({
        message : "validation failed",
        errors
        })

        return;
    }

    req.body = result.data;
    next();
    
    

};