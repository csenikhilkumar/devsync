import { Request,Response } from "express";
import { StatusCodes } from "http-status-codes";
import { IWorkspace, Workspace } from "../models/workspace";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";
import { createTaskSchemaInput, updateTaskSchemaInput } from "../schemas/task.schema";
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




export const getTask = asyncHandler(
    async(
        req:Request,
        res : Response,
        
    ):Promise<void>=>{
        const workspaceId = String(req.params.workspaceId)

        const filter : Record<string,unknown>={
            workspace : new Types.ObjectId(workspaceId)
        }

        if(typeof req.query.status === "string"){
            filter.status = req.query.status;
        }

        if(typeof req.query.priority === "string"){
            filter.priority = req.query.priority;
        }

        const tasks = await Task.find(filter)
            .populate("createdBy","name email")
            .populate("assignedTo" , "name email")
            .sort({createdAt : -1})


        res
            .status(StatusCodes.OK)
            .json(
                new ApiResponse(
                    StatusCodes.OK,
                    tasks,
                    "Tasks fetched Successfully"
                )
            )
    }
)



export const updateTask = asyncHandler(
    async(
        req : Request,
        res : Response
    ):Promise<void>=>{
        if(!req.workspace){
            throw new ApiError(
                StatusCodes.FORBIDDEN,
                "workspace access required"
            )
        }

        const workspaceId = String(req.params.workspaceId)
        const taskId = String(req.params.taskId)

        const task = await Task.findOne({
            _id : taskId,
            workspace : new Types.ObjectId(workspaceId)
        })


        if(!task) { 
            throw new ApiError(
                StatusCodes.NOT_FOUND,
                "Task not found"
            )
        }

        const update = req.body as updateTaskSchemaInput

        if(update.assignedTo){
            ensureAssignedInWorkspace(req.workspace,update.assignedTo)
        }

        if(update.title !== undefined)task.title = update.title
        if(update.description !== undefined) task.description = update.description
        if(update.status !== undefined) task.status = update.status
        if(update.priority !== undefined) task.priority = update.priority
        
        if(update.assignedTo === null){
            task.assignedTo = undefined
        } else if(update.assignedTo !== undefined) {
            task.assignedTo = new Types.ObjectId(update.assignedTo)
        }


        if(update.dueDate === null) {
            task.dueDate = undefined
        }else if(update.dueDate !== undefined){
            task.dueDate = update.dueDate
        }

        await task.save()

        res
            .status(StatusCodes.OK)
            .json(
                new ApiResponse(
                    StatusCodes.OK,
                    task,
                    "Task updated successfully"
                )
            )

    }
)




export const deleteTask = asyncHandler(
    async(
        req : Request,
        res : Response
    ):Promise<void>=>{
        if(!req.user || !req.workspaceMember){
            throw new ApiError(
                StatusCodes.UNAUTHORIZED,
                "Not Authorized"
            )
        }

        const workspaceId = String(req.params.workspaceId)
        const taskId = String(req.params.taskId)

        const task = await Task.findOne({
            _id : taskId,
            workspace : new Types.ObjectId(workspaceId)
        })

        if(!task){
            throw new ApiError(
                StatusCodes.NOT_FOUND,
                "Task Not found"
            )
        }

        const isCreater = String(task.createdBy) === req.user.userId
        const isAdminOrOwner = req.workspaceMember.role === "owner" || req.workspaceMember.role === "admin"
        

        if(!isCreater || ! isAdminOrOwner){
            throw new ApiError(
                StatusCodes.FORBIDDEN,
                "Only the task creator,workspace admin, or owner can delete task"
            )
        }

        await task.deleteOne()

        res
            .status(StatusCodes.OK)
            .json(
                new ApiResponse(
                    StatusCodes.OK,
                    null,
                    "task deleted successfully"
                )
            )

    }
)