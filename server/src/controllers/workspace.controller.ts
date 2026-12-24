import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";
import { StatusCodes } from "http-status-codes";
import { createWorkSpaceInput } from "../schemas/workspace.schema";
import { Workspace } from "../models/workspace";
import { Types } from "mongoose";
import { ApiResponse } from "../utils/ApiResponse";




export const createWorkSpace = asyncHandler(
    async(req:Request,res : Response):Promise<void>=>{
        const userId = req.user?.userId
        if (!userId){
            throw new ApiError(StatusCodes.UNAUTHORIZED,"Not authorized")
        }
        const {name,description} = req.body as createWorkSpaceInput;
        const workspace = await Workspace.create({
            name,
            description,
            owner : new Types.ObjectId(userId),
            members : [
                {
                    user : new Types.ObjectId(userId),
                    role : "owner"
                }
            ]
        })

        res
            .status(StatusCodes.CREATED)
            .json(
                new ApiResponse(
                    StatusCodes.CREATED,
                    workspace,
                    "WorkSpace created SuccessFully"
                )
            )
    }
)



export const getMyWorkSpace = asyncHandler(
    async(
        req:Request,
        res:Response
    ):Promise<void> =>{
        const userId = req.user?.userId
        if(!userId){
            throw new ApiError(StatusCodes.UNAUTHORIZED,"Not Authorized")
        }
        const workspaces = await Workspace.find({
            "members.user" : new Types.ObjectId(userId)
        })
            .populate("owner","email name")
            .populate("members.user","email name")
            .sort({updatedAt : -1})
            
        res
            .status(StatusCodes.OK)
            .json(
                new ApiResponse(
                    StatusCodes.OK,
                    workspaces,
                    "Workspaces fetched successfully"
                    
                )
            )
    }

    
)