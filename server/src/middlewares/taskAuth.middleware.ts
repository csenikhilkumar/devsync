import { IWorkspace, IWorkspaceMember, Workspace } from "../models/workspace";
import { Request,Response,NextFunction } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";
import { StatusCodes } from "http-status-codes";


declare global {
    namespace Express {
        interface Request {
            workspace? : IWorkspace,
            workspaceMember?:IWorkspaceMember
        }
    }
}


export const requireWorkSpaceMember = asyncHandler(
    async(req:Request,res:Response,next:NextFunction):Promise<void>=>{
        const userId = req.user?.userId

        if(!userId){
            throw new ApiError(StatusCodes.UNAUTHORIZED,"UnAuthorized access")
        }
        const workspaceId = String(req.params.workspaceId);
        const workspace = await Workspace.findById(workspaceId)
        
        if(!workspace){
            throw new ApiError(StatusCodes.NOT_FOUND,"workspace not found")
        }

        const member = await workspace.members.find((m)=>String(m.user) === userId)
        if(!member){
            throw new ApiError(StatusCodes.FORBIDDEN,"you are not a member of this workspace")
        }

        req.workspace = workspace
        req.workspaceMember = member
        next()
    }
)