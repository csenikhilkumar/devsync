import { Request,Response,RequestHandler, NextFunction } from "express";

type AsyncHandler =(
    req : Request,
    res : Response,
    next : NextFunction
) => Promise<unknown>;

export const asyncHandler = (fn:AsyncHandler) : RequestHandler=>(req:Request,res:Response,next :NextFunction):void=>{
    Promise.resolve(fn(req,res,next)).catch((err:unknown)=>next(err))
}