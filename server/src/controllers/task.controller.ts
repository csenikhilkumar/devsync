import { Request,Response } from "express";
import { StatusCodes } from "http-status-codes";
import { IWorkspace } from "../models/workspace";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";
import { createTaskSchemaInput } from "../schemas/task.schema";
import { Task} from "../models/task";
import { Types } from "mongoose";
import { ApiResponse } from "../utils/ApiResponse";



const ensureAssignedInWorkspace = (workspace:IWorkspace,userId:string):void=>{
    const isMember = workspace.members.some((m)=>String(m.user) === userId)
    if(!isMember){
        throw new ApiError(
            StatusCodes.BAD_REQUEST,
            "Assiged user is not member of this workspace"
        )
    }
}


export const createTask = asyncHandler(
    async(
        req : Request,
        res : Response
    ):Promise<void>=>{
        if(!req.user || !req.workspace){
            throw new ApiError(
                StatusCodes.UNAUTHORIZED,
                "Not authorized"
            )
        }

        const {title,description,status,priority,assignedTo,dueDate} = req.body as createTaskSchemaInput

        if(assignedTo){
            ensureAssignedInWorkspace(req.workspace,assignedTo)
        }

        const task = await Task.create(
            {
                title,
                description,
                status,
                priority,
                workspace : new Types.ObjectId(String(req.workspace._id)),
                assignedTo : assignedTo ? new Types.ObjectId(assignedTo) : undefined ,
                createdBy : new Types.ObjectId(req.user.userId),
                dueDate,
            }
        )

        res
            .status(StatusCodes.CREATED)
            .json(
                new ApiResponse(
                    StatusCodes.CREATED,
                    task,
                    "Task created successFully"
                )
            )
    }
)